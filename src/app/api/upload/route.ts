import { NextRequest, NextResponse } from "next/server";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth/token";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import path from "path";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in to upload images." },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired session. Please log in again." },
        { status: 401 }
      );
    }

    const contentLength = Number(request.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > 5 * 1024 * 1024 + 64 * 1024) {
      return NextResponse.json(
        { success: false, message: "Upload request exceeds the 5MB limit." },
        { status: 413 }
      );
    }

    // 2. Parse multipart form data
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid multipart upload request." },
        { status: 400 }
      );
    }
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "No image file provided." },
        { status: 400 }
      );
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported file type. Please upload JPEG, PNG, or WebP.",
        },
        { status: 400 }
      );
    }

    // Max 5MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "File size exceeds 5MB limit." },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase();
    if (
      file.name.length > 255 ||
      /[\\/\0-\x1F\x7F]/u.test(file.name)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid image filename." },
        { status: 400 }
      );
    }
    const expectedMime: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };
    if (!expectedMime[extension] || expectedMime[extension] !== file.type) {
      return NextResponse.json(
        { success: false, message: "Invalid image filename or extension." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const signature = buffer.subarray(0, 12).toString("hex").toLowerCase();
    const isJpeg = signature.startsWith("ffd8ff");
    const isPng = signature.startsWith("89504e470d0a1a0a");
    const isWebP =
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP";
    if (
      (file.type === "image/jpeg" && !isJpeg) ||
      (file.type === "image/png" && !isPng) ||
      (file.type === "image/webp" && !isWebP)
    ) {
      return NextResponse.json(
        { success: false, message: "The uploaded file does not contain a valid supported image." },
        { status: 400 }
      );
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { success: false, message: "Cloudinary is not configured." },
        { status: 503 }
      );
    }

    try {
      const cloudinaryUrl = await uploadToCloudinary(
        buffer,
        "secondcart/products",
        randomUUID()
      );
      return NextResponse.json({ success: true, url: cloudinaryUrl }, { status: 200 });
    } catch (error) {
      console.error("Cloudinary upload failed:", error instanceof Error ? error.name : "UnknownError");
      return NextResponse.json(
        { success: false, message: "Image upload failed. Please try again." },
        { status: 502 }
      );
    }
  } catch {
    console.error("Image upload failed");
    return NextResponse.json(
      { success: false, message: "Failed to upload image." },
      { status: 500 }
    );
  }
}
