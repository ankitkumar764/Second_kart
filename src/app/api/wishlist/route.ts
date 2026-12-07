import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Wishlist from "@/models/Wishlist";
import Product from "@/models/Product";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth/token";
import { Product as ProductType } from "@/types/product";
import { SAMPLE_PRODUCTS } from "@/lib/data/products";

/* ------------------------------------------------------------------ */
/*  GET: Fetch authenticated user's wishlist                           */
/* ------------------------------------------------------------------ */
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in to view your wishlist.",
        },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired session. Please log in again.",
        },
        { status: 401 }
      );
    }

    await connectDB();

    const wishlistDocs = await Wishlist.find({ user: payload.id })
      .sort({ createdAt: -1 })
      .populate("product")
      .lean();

    const formattedWishlist: ProductType[] = [];
    const validProductIds: string[] = [];
    const orphanedDocIds: mongoose.Types.ObjectId[] = [];

    for (const item of wishlistDocs) {
      // 1. If it's a valid DB product
      if (item.product && typeof item.product === "object" && "_id" in item.product) {
        const p = item.product as unknown as {
          _id: mongoose.Types.ObjectId;
          title: string;
          description: string;
          price: number;
          originalPrice?: number;
          condition: string;
          category: string;
          location: string;
          imageUrl: string;
          images?: string[];
          isVerifiedSeller?: boolean;
          createdAt: Date;
          sellerName?: string;
          sellerCampus?: string;
        };

        const idStr = p._id.toString();
        validProductIds.push(idStr);
        formattedWishlist.push({
          id: idStr,
          name: p.title,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice,
          condition: p.condition as ProductType["condition"],
          category: p.category,
          location: p.location,
          imageUrl: p.imageUrl || p.images?.[0] || "",
          isWishlisted: true,
          isVerifiedSeller: p.isVerifiedSeller,
          postedAt: new Date(p.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          sellerName: p.sellerName,
          sellerCampus: p.sellerCampus,
        });
      }
      else {
        const sampleProduct = SAMPLE_PRODUCTS.find(
          (sample) => sample.id === item.productId
        );
        if (sampleProduct) {
          validProductIds.push(sampleProduct.id);
          formattedWishlist.push({ ...sampleProduct, isWishlisted: true });
        } else {
        orphanedDocIds.push(item._id as mongoose.Types.ObjectId);
        }
      }
    }

    // Clean up orphaned deleted products silently in background
    if (orphanedDocIds.length > 0) {
      Wishlist.deleteMany({ _id: { $in: orphanedDocIds } }).catch((err) =>
        console.error("Cleanup orphaned wishlist items error:", err)
      );
    }

    return NextResponse.json(
      {
        success: true,
        wishlist: formattedWishlist,
        productIds: validProductIds,
      },
      { status: 200 }
    );
  } catch {
    console.error("GET wishlist failed");
    return NextResponse.json(
      { success: false, message: "Failed to fetch wishlist." },
      { status: 500 }
    );
  }
}

/* ------------------------------------------------------------------ */
/*  POST: Add product to authenticated user's wishlist                 */
/* ------------------------------------------------------------------ */
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in to add items to your wishlist.",
        },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired session. Please log in again.",
        },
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
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }
    const data = body as Record<string, unknown>;
    const productId = typeof data.productId === "string" ? data.productId : undefined;

    if (!productId || typeof productId !== "string" || !productId.trim()) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required." },
        { status: 400 }
      );
    }

    const cleanProductId = productId.trim();

    await connectDB();
    const isDbProduct = mongoose.isValidObjectId(cleanProductId);
    const dbProd = isDbProduct
      ? await Product.findById(cleanProductId).lean()
      : null;
    const sampleProduct = isDbProduct
      ? undefined
      : SAMPLE_PRODUCTS.find((sample) => sample.id === cleanProductId);
    if (!dbProd && !sampleProduct) {
      return NextResponse.json(
        {
          success: false,
          message: isDbProduct ? "Product not found." : "Invalid product ID.",
        },
        { status: isDbProduct ? 404 : 400 }
      );
    }

    // 2. Prevent duplicate entries
    const existing = await Wishlist.findOne({
      user: payload.id,
      productId: cleanProductId,
    });

    if (existing) {
      return NextResponse.json(
        {
          success: true,
          message: "Product is already in your wishlist.",
          isWishlisted: true,
        },
        { status: 200 }
      );
    }

    // 3. Create entry
    await Wishlist.create({
      user: payload.id,
      product: isDbProduct ? cleanProductId : undefined,
      productId: cleanProductId,
      mockProduct: sampleProduct,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product added to wishlist.",
        isWishlisted: true,
      },
      { status: 201 }
    );
  } catch (error) {
    // Handle duplicate key error in case of race conditions
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: number }).code === 11000
    ) {
      return NextResponse.json(
        {
          success: true,
          message: "Product is already in your wishlist.",
          isWishlisted: true,
        },
        { status: 200 }
      );
    }

    console.error("POST wishlist failed");
    return NextResponse.json(
      { success: false, message: "Failed to add to wishlist." },
      { status: 500 }
    );
  }
}
