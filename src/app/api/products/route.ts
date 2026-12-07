import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth/token";
import User from "@/models/User";
import { isAllowedProductImageUrl } from "@/lib/products/image-url";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. You must be logged in to create a listing.",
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

    // 2. Parse request body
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
    const title = typeof data.title === "string" ? data.title : undefined;
    const description =
      typeof data.description === "string" ? data.description : undefined;
    const category =
      typeof data.category === "string" ? data.category : undefined;
    const price = data.price;
    const originalPrice = data.originalPrice;
    const condition =
      typeof data.condition === "string" ? data.condition : undefined;
    const images = data.images;
    const location =
      typeof data.location === "string" ? data.location : undefined;

    // 3. Backend validations
    if (!title || typeof title !== "string" || title.trim().length < 3) {
      return NextResponse.json(
        { success: false, message: "Title must be at least 3 characters long." },
        { status: 400 }
      );
    }

    if (title.trim().length > 120) {
      return NextResponse.json(
        { success: false, message: "Title cannot exceed 120 characters." },
        { status: 400 }
      );
    }

    if (
      !description ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Description must be at least 10 characters long.",
        },
        { status: 400 }
      );
    }

    if (
      !category ||
      typeof category !== "string" ||
      !category.trim() ||
      category.trim().length > 80
    ) {
      return NextResponse.json(
        { success: false, message: "Category is required." },
        { status: 400 }
      );
    }

    const numericPrice =
      typeof price === "number" || typeof price === "string"
        ? (typeof price === "string" && !price.trim() ? NaN : Number(price))
        : NaN;
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid price." },
        { status: 400 }
      );
    }

    let numericOriginalPrice: number | undefined;
    if (
      originalPrice !== undefined &&
      originalPrice !== null &&
      !(typeof originalPrice === "string" && !originalPrice.trim())
    ) {
      numericOriginalPrice =
        typeof originalPrice === "number" || typeof originalPrice === "string"
          ? (typeof originalPrice === "string" && !originalPrice.trim()
              ? NaN
              : Number(originalPrice))
          : NaN;
      if (!Number.isFinite(numericOriginalPrice) || numericOriginalPrice < 0) {
        return NextResponse.json(
          { success: false, message: "Original price must be a valid positive number." },
          { status: 400 }
        );
      }
    }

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

    // Process images (array or single string)
    let imageUrls: string[] = [];
    if (Array.isArray(images)) {
      if (images.length > 5 || images.length === 0) {
        return NextResponse.json(
          { success: false, message: "Provide between 1 and 5 product images." },
          { status: 400 }
        );
      }
      imageUrls = images
        .filter((img): img is string => typeof img === "string")
        .map((img) => img.trim())
        .filter(isAllowedProductImageUrl);
      if (imageUrls.length !== images.length) {
        return NextResponse.json(
          { success: false, message: "Every image must be a valid Cloudinary URL." },
          { status: 400 }
        );
      }
    } else if (typeof images === "string" && images.trim() !== "") {
      imageUrls = [images.trim()].filter(isAllowedProductImageUrl);
    }

    if (imageUrls.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one product image is required." },
        { status: 400 }
      );
    }
    if (imageUrls.length > 5) {
      return NextResponse.json(
        { success: false, message: "A listing cannot contain more than 5 images." },
        { status: 400 }
      );
    }

    if (
      !location ||
      typeof location !== "string" ||
      !location.trim() ||
      location.trim().length > 120
    ) {
      return NextResponse.json(
        { success: false, message: "Campus location is required." },
        { status: 400 }
      );
    }

    // 4. Connect to database
    await connectDB();
    const seller = await User.findById(payload.id).select("name isVerifiedSeller").lean();
    if (!seller) {
      return NextResponse.json(
        { success: false, message: "Seller account not found." },
        { status: 404 }
      );
    }

    // 5. Create product associated with authenticated seller
    const newProduct = await Product.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      condition: condition as
        | "Brand New"
        | "New"
        | "Like New"
        | "Gently Used"
        | "Good"
        | "Fair",
      images: imageUrls,
      imageUrl: imageUrls[0],
      location: location.trim(),
      seller: payload.id,
      sellerName: seller.name,
      isVerifiedSeller: seller.isVerifiedSeller === true,
      isAvailable: true,
    });

    const createdProduct = newProduct as unknown as {
      _id: { toString(): string };
      title: string;
      price: number;
    };
    return NextResponse.json(
      {
        success: true,
        message: "Product listing created successfully.",
        product: {
          id: createdProduct._id.toString(),
          title: createdProduct.title,
          price: createdProduct.price,
        },
      },
      { status: 201 }
    );
  } catch {
    console.error("Create product listing failed");
    return NextResponse.json(
      { success: false, message: "Failed to create product listing." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    const products = await Product.find({ isAvailable: true })
      .sort({ createdAt: -1 })
      .populate("seller", "name");

    return NextResponse.json({ success: true, products }, { status: 200 });
  } catch {
    console.error("Get products failed");
    return NextResponse.json(
      { success: false, message: "Failed to fetch products." },
      { status: 500 }
    );
  }
}
