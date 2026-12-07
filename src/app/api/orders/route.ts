import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getRequestUserId } from "@/lib/auth/request-user";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return NextResponse.json(
      { success: false, message: "Please log in to view your requests." },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const orders = await Order.find({
      $or: [{ buyer: userId }, { seller: userId }],
    })
      .sort({ updatedAt: -1 })
      .lean();
    const userIds = [
      ...new Set(
        orders.flatMap((order) => [
          order.buyer.toString(),
          order.seller.toString(),
        ])
      ),
    ];
    const people = await User.find({ _id: { $in: userIds } })
      .select("name email")
      .lean();
    const peopleById = new Map(
      people.map((person) => [person._id.toString(), person])
    );
    const visibleOrders = orders.map((order) => {
      const buyerId = order.buyer.toString();
      const sellerId = order.seller.toString();
      const buyer = peopleById.get(buyerId);
      const seller = peopleById.get(sellerId);
      const canShareContacts =
        order.status === "accepted" || order.status === "completed";

      return {
        ...order,
        buyer: {
          _id: buyerId,
          name: buyer?.name || "Student",
          email: canShareContacts || buyerId === userId ? buyer?.email || "" : "",
        },
        seller: {
          _id: sellerId,
          name: seller?.name || "Student",
          email:
            canShareContacts || sellerId === userId ? seller?.email || "" : "",
        },
      };
    });

    return NextResponse.json({ success: true, orders: visibleOrders });
  } catch (error) {
    console.error("GET orders failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load your requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return NextResponse.json(
      { success: false, message: "Please log in to request this item." },
      { status: 401 }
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

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof (body as Record<string, unknown>).productId !== "string"
  ) {
    return NextResponse.json(
      { success: false, message: "A valid product ID is required." },
      { status: 400 }
    );
  }

  const { productId } = body as { productId: string };
  if (!mongoose.isValidObjectId(productId)) {
    return NextResponse.json(
      { success: false, message: "Invalid product ID format." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const product = await Product.findOne({
      _id: productId,
      isAvailable: true,
    }).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, message: "This item is no longer available." },
        { status: 404 }
      );
    }

    if (product.seller.toString() === userId) {
      return NextResponse.json(
        { success: false, message: "You cannot request your own listing." },
        { status: 403 }
      );
    }

    const activeOrder = await Order.findOne({
      product: productId,
      buyer: userId,
      status: { $in: ["requested", "accepted"] },
    });

    if (activeOrder) {
      return NextResponse.json(
        { success: false, message: "You already have an active request for this item." },
        { status: 409 }
      );
    }

    const orderData = {
      seller: product.seller,
      productTitle: product.title,
      productImage: product.imageUrl || product.images[0],
      price: product.price,
      location: product.location,
      status: "requested" as const,
      activeBuyerProduct: `${product._id.toString()}:${userId}`,
    };

    const order = await Order.create({
      ...orderData,
      product: product._id,
      buyer: userId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Request sent to the seller.",
        orderId: order._id,
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "You already requested this item." },
        { status: 409 }
      );
    }

    console.error("POST order failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send your request." },
      { status: 500 }
    );
  }
}
