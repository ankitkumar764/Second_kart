import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth/token";
import { isAllowedProductImageUrl } from "@/lib/products/image-url";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/* ------------------------------------------------------------------ */
/*  GET: Fetch single product details                                  */
/* ------------------------------------------------------------------ */
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID format." },
        { status: 400 }
      );
    }

    await connectDB();
    const product = await Product.findById(id).populate("seller", "name");

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product }, { status: 200 });
  } catch {
    console.error("GET product failed");
    return NextResponse.json(
      { success: false, message: "Failed to fetch product." },
      { status: 500 }
    );
  }
}

/* ------------------------------------------------------------------ */
/*  PATCH: Update an existing listing (Owner only)                    */
/* ------------------------------------------------------------------ */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    // 1. Authenticate user
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in to edit listings.",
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

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID format." },
        { status: 400 }
      );
    }

    await connectDB();

    // 2. Find listing
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Listing not found." },
        { status: 404 }
      );
    }

    // 3. Ownership check: Only the seller who created the product can edit
    if (product.seller.toString() !== payload.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. You can only edit your own listings.",
        },
        { status: 403 }
      );
    }

    const hasOpenRequests = await Order.exists({
      product: product._id,
      status: { $in: ["requested", "accepted"] },
    });
    if (hasOpenRequests || product.reservedOrder) {
      return NextResponse.json(
        {
          success: false,
          message: "Respond to active requests before editing this listing.",
        },
        { status: 409 }
      );
    }

    // 4. Parse request body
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
    const {
      title,
      description,
      category,
      price,
      originalPrice,
      condition,
      location,
      isAvailable,
      images,
      imageUrl,
    } = data;

    // Validate fields if provided
    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 3) {
        return NextResponse.json(
          { success: false, message: "Title must be at least 3 characters." },
          { status: 400 }
        );
      }
      if (title.trim().length > 120) {
        return NextResponse.json(
          { success: false, message: "Title cannot exceed 120 characters." },
          { status: 400 }
        );
      }
      product.title = title.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length < 10 ||
        description.trim().length > 3000
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Description must be at least 10 characters.",
          },
          { status: 400 }
        );
      }
      product.description = description.trim();
    }

    if (category !== undefined) {
      if (
        typeof category !== "string" ||
        !category.trim() ||
        category.trim().length > 80
      ) {
        return NextResponse.json(
          { success: false, message: "Category cannot be empty." },
          { status: 400 }
        );
      }
      product.category = category.trim();
    }

    if (price !== undefined) {
      if (typeof price !== "number" && typeof price !== "string") {
        return NextResponse.json(
          { success: false, message: "Please provide a valid price." },
          { status: 400 }
        );
      }
      const numPrice =
        typeof price === "string" && !price.trim() ? NaN : Number(price);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        return NextResponse.json(
          { success: false, message: "Please provide a valid price." },
          { status: 400 }
        );
      }
      product.price = numPrice;
    }

    if (originalPrice !== undefined) {
      if (originalPrice === null || originalPrice === "") {
        product.originalPrice = undefined;
      } else {
        if (typeof originalPrice !== "number" && typeof originalPrice !== "string") {
          return NextResponse.json(
            { success: false, message: "Original price must be positive." },
            { status: 400 }
          );
        }
        const numOrig =
          typeof originalPrice === "string" && !originalPrice.trim()
            ? NaN
            : Number(originalPrice);
        if (!Number.isFinite(numOrig) || numOrig < 0) {
          return NextResponse.json(
            { success: false, message: "Original price must be positive." },
            { status: 400 }
          );
        }
        product.originalPrice = numOrig;
      }
    }

    if (condition !== undefined) {
      const allowedConditions = [
        "Brand New",
        "New",
        "Like New",
        "Gently Used",
        "Good",
        "Fair",
      ];
      if (
        typeof condition !== "string" ||
        !allowedConditions.includes(condition)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Condition must be one of: ${allowedConditions.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      product.condition = condition as
        | "Brand New"
        | "New"
        | "Like New"
        | "Gently Used"
        | "Good"
        | "Fair";
    }

    if (location !== undefined) {
      if (
        typeof location !== "string" ||
        !location.trim() ||
        location.trim().length > 120
      ) {
        return NextResponse.json(
          { success: false, message: "Campus location cannot be empty." },
          { status: 400 }
        );
      }
      product.location = location.trim();
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== "boolean") {
        return NextResponse.json(
          { success: false, message: "isAvailable must be a boolean." },
          { status: 400 }
        );
      }
      product.isAvailable = isAvailable;
    }

    if (images !== undefined) {
      if (!Array.isArray(images) || images.length === 0 || images.length > 5) {
        return NextResponse.json(
          { success: false, message: "Provide between 1 and 5 product images." },
          { status: 400 }
        );
      }
      const validImages = images
        .filter((img): img is string => typeof img === "string")
        .map((img) => img.trim())
        .filter(isAllowedProductImageUrl);
      if (images.length === 0 || validImages.length !== images.length) {
        return NextResponse.json(
          { success: false, message: "Every image must be a valid Cloudinary URL." },
          { status: 400 }
        );
      }
      if (validImages.length > 0) {
        product.images = validImages;
        product.imageUrl = validImages[0];
      }
    } else if (imageUrl !== undefined) {
      try {
        if (typeof imageUrl !== "string" || !isAllowedProductImageUrl(imageUrl)) {
          return NextResponse.json(
            { success: false, message: "Image URL must use HTTPS." },
            { status: 400 }
          );
        }
        product.imageUrl = imageUrl;
      } catch {
        return NextResponse.json(
          { success: false, message: "Invalid image URL." },
          { status: 400 }
        );
      }
    }

    await product.save();

    return NextResponse.json(
      {
        success: true,
        message: "Listing updated successfully.",
        product,
      },
      { status: 200 }
    );
  } catch {
    console.error("PATCH product failed");
    return NextResponse.json(
      { success: false, message: "Failed to update listing." },
      { status: 500 }
    );
  }
}

/* ------------------------------------------------------------------ */
/*  DELETE: Remove a listing (Owner only)                             */
/* ------------------------------------------------------------------ */
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // 1. Authenticate user
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in to delete listings.",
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

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID format." },
        { status: 400 }
      );
    }

    await connectDB();

    // 2. Find listing
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Listing not found." },
        { status: 404 }
      );
    }

    // 3. Ownership check: Only the seller who created the product can delete
    if (product.seller.toString() !== payload.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden. You can only delete your own listings.",
        },
        { status: 403 }
      );
    }

    const hasOpenRequests = await Order.exists({
      product: product._id,
      status: { $in: ["requested", "accepted"] },
    });
    if (hasOpenRequests) {
      return NextResponse.json(
        {
          success: false,
          message: "Respond to all active requests before deleting this listing.",
        },
        { status: 409 }
      );
    }

    // 4. Delete document
    await Product.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
        message: "Listing deleted successfully.",
      },
      { status: 200 }
    );
  } catch {
    console.error("DELETE product failed");
    return NextResponse.json(
      { success: false, message: "Failed to delete listing." },
      { status: 500 }
    );
  }
}
