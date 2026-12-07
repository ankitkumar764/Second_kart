import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache =
  global.mongooseCache || (global.mongooseCache = { conn: null, promise: null });

/**
 * Reusable MongoDB connection utility for Next.js App Router
 * with connection caching across development hot reloads.
 */
export async function connectDB(): Promise<typeof mongoose> {
  const MONGODB_URI = process.env.MONGODB_URI?.trim();

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }
  if (
    !/^mongodb(\+srv)?:\/\//i.test(MONGODB_URI) ||
    /[\s\u0000-\u001f]/u.test(MONGODB_URI)
  ) {
    throw new Error("MONGODB_URI has an invalid format");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export const connectToDatabase = connectDB;
export default connectDB;
