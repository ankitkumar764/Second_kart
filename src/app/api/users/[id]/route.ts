import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";
import { AUTH_COOKIE_NAME, verifyToken } from "@/lib/auth/token";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid seller ID." }, { status: 400 });
    }
    await connectDB();
    const user = await User.findById(id).select("name location bio profileImage createdAt").lean();
    if (!user) {
      return NextResponse.json({ success: false, message: "Seller not found." }, { status: 404 });
    }

    const products = await Product.find({ seller: id, isAvailable: true })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      seller: {
        id: user._id.toString(),
        name: user.name,
        location: user.location || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
        createdAt: user.createdAt,
      },
      products,
    });
  } catch (error) {
    console.error("Seller profile error:", error);
    return NextResponse.json({ success: false, message: "Failed to load seller profile." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }
    const { id } = await params;
    if (payload.id !== id) {
      return NextResponse.json({ success: false, message: "You can only edit your own profile." }, { status: 403 });
    }

    const body = await request.json();
    const location = typeof body.location === "string" ? body.location.trim() : undefined;
    const bio = typeof body.bio === "string" ? body.bio.trim() : undefined;
    const profileImage = typeof body.profileImage === "string" ? body.profileImage.trim() : undefined;

    if (location !== undefined && location.length > 120) {
      return NextResponse.json({ success: false, message: "Location cannot exceed 120 characters." }, { status: 400 });
    }
    if (bio !== undefined && bio.length > 500) {
      return NextResponse.json({ success: false, message: "Bio cannot exceed 500 characters." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(
      id,
      {
        ...(location !== undefined ? { location } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(profileImage !== undefined ? { profileImage } : {}),
      },
      { new: true, runValidators: true }
    ).select("name location bio profileImage createdAt");

    if (!user) {
      return NextResponse.json({ success: false, message: "User not found." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      seller: {
        id: user._id.toString(),
        name: user.name,
        location: user.location || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ success: false, message: "Failed to update profile." }, { status: 500 });
  }
}
