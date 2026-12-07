import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getRequestUserId } from "@/lib/auth/request-user";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { OrderStatus } from "@/types/order";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const ALLOWED_STATUSES: OrderStatus[] = [
  "accepted",
  "rejected",
  "cancelled",
  "completed",
];

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const userId = await getRequestUserId(request);
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return NextResponse.json(
      { success: false, message: "Please log in to update this request." },
      { status: 401 }
    );
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, message: "Invalid request ID format." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  const status =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).status
      : undefined;

  if (
    typeof status !== "string" ||
    !ALLOWED_STATUSES.includes(status as OrderStatus)
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid request status." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Request not found." },
        { status: 404 }
      );
    }

    const isBuyer = order.buyer.toString() === userId;
    const isSeller = order.seller.toString() === userId;
    if (!isBuyer && !isSeller) {
      return NextResponse.json(
        { success: false, message: "You cannot update this request." },
        { status: 403 }
      );
    }

    const nextStatus = status as OrderStatus;

    if (nextStatus === "accepted" || nextStatus === "rejected") {
      if (!isSeller || order.status !== "requested") {
        return NextResponse.json(
          { success: false, message: "Only the seller can respond to a pending request." },
          { status: 409 }
        );
      }

      if (nextStatus === "rejected") {
        const rejectedOrder = await Order.findOneAndUpdate(
          { _id: id, seller: userId, status: "requested" },
          {
            $set: { status: "rejected" },
            $unset: { activeBuyerProduct: 1 },
          },
          { new: true }
        );
        if (!rejectedOrder) {
          return NextResponse.json(
            { success: false, message: "This request has already changed." },
            { status: 409 }
          );
        }
        return NextResponse.json({ success: true, order: rejectedOrder });
      }

      const reservedProduct = await Product.findOneAndUpdate(
        {
          _id: order.product,
          isAvailable: true,
          reservedOrder: { $exists: false },
        },
        { $set: { isAvailable: false, reservedOrder: order._id } },
        { new: true }
      );

      if (!reservedProduct) {
        return NextResponse.json(
          { success: false, message: "This item is no longer available to reserve." },
          { status: 409 }
        );
      }

      const acceptedOrder = await Order.findOneAndUpdate(
        { _id: id, seller: userId, status: "requested" },
        { $set: { status: "accepted" } },
        { new: true }
      );

      if (!acceptedOrder) {
        await Product.updateOne(
          { _id: order.product, reservedOrder: order._id },
          { $set: { isAvailable: true }, $unset: { reservedOrder: 1 } }
        );
        return NextResponse.json(
          { success: false, message: "This request has already changed." },
          { status: 409 }
        );
      }

      return NextResponse.json({ success: true, order: acceptedOrder });
    }

    if (nextStatus === "cancelled") {
      const canCancel =
        (order.status === "requested" && isBuyer) ||
        (order.status === "accepted" && (isBuyer || isSeller));
      if (!canCancel) {
        return NextResponse.json(
          { success: false, message: "This request can no longer be cancelled." },
          { status: 409 }
        );
      }

      const previousStatus = order.status;
      const cancelledOrder = await Order.findOneAndUpdate(
        { _id: id, status: previousStatus },
        {
          $set: { status: "cancelled" },
          $unset: { activeBuyerProduct: 1 },
        },
        { new: true }
      );
      if (!cancelledOrder) {
        return NextResponse.json(
          { success: false, message: "This request has already changed." },
          { status: 409 }
        );
      }

      if (previousStatus === "accepted") {
        const activeBuyerProduct = `${order.product.toString()}:${order.buyer.toString()}`;
        try {
          const release = await Product.updateOne(
            { _id: order.product, reservedOrder: order._id },
            { $set: { isAvailable: true }, $unset: { reservedOrder: 1 } }
          );
          if (release.matchedCount === 0) {
            await Order.updateOne(
              { _id: id, status: "cancelled" },
              { $set: { status: "accepted", activeBuyerProduct } }
            );
            return NextResponse.json(
              { success: false, message: "Could not release the reserved item. Please try again." },
              { status: 409 }
            );
          }
        } catch (error) {
          await Order.updateOne(
            { _id: id, status: "cancelled" },
            { $set: { status: "accepted", activeBuyerProduct } }
          );
          throw error;
        }
      }

      return NextResponse.json({ success: true, order: cancelledOrder });
    }

    if (nextStatus === "completed") {
      if (order.status !== "accepted") {
        return NextResponse.json(
          { success: false, message: "Only an accepted request can be completed." },
          { status: 409 }
        );
      }

      const completedOrder = await Order.findOneAndUpdate(
        { _id: id, status: "accepted" },
        {
          $set: { status: "completed" },
          $unset: { activeBuyerProduct: 1 },
        },
        { new: true }
      );
      if (!completedOrder) {
        return NextResponse.json(
          { success: false, message: "This request has already changed." },
          { status: 409 }
        );
      }

      try {
        await Product.updateOne(
          { _id: order.product, reservedOrder: order._id },
          { $unset: { reservedOrder: 1 } }
        );
      } catch (error) {
        await Order.updateOne(
          { _id: id, status: "completed" },
          {
            $set: {
              status: "accepted",
              activeBuyerProduct: `${order.product.toString()}:${order.buyer.toString()}`,
            },
          }
        );
        throw error;
      }

      return NextResponse.json({ success: true, order: completedOrder });
    }

    return NextResponse.json(
      { success: false, message: "This status change is not supported." },
      { status: 400 }
    );
  } catch (error) {
    console.error("PATCH order failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update this request." },
      { status: 500 }
    );
  }
}
