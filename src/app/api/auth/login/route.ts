import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { signToken, AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS } from "@/lib/auth/token";

export async function POST(request: NextRequest) {
  try {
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
    const email = typeof data.email === "string" ? data.email : undefined;
    const password = typeof data.password === "string" ? data.password : undefined;

    // 1. Email validation
    if (!email || typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // 2. Password validation
    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "Password is required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 3. Connect to database
    await connectDB();

    // 4. Find user by email
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // Safe generic message to prevent account enumeration
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // 5. Verify password securely using bcryptjs
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // Safe generic message
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const userSession = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    // 6. Sign JWT token
    const token = await signToken(userSession);

    // 7. Build response and set secure HTTP-only cookie
    const response = NextResponse.json(
      {
        success: true,
        message: "Logged in successfully.",
        user: userSession,
      },
      { status: 200 }
    );

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      ...AUTH_COOKIE_OPTIONS,
    });

    return response;
  } catch {
    console.error("Login API failed");
    return NextResponse.json(
      { success: false, message: "Failed to process login request." },
      { status: 500 }
    );
  }
}
