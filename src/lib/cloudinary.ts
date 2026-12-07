import { v2 as cloudinary } from "cloudinary";
import { isAllowedProductImageUrl } from "@/lib/products/image-url";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const isCloudinaryConfigured = (): boolean => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const placeholderPattern = /^(replace|your_|example|placeholder)/i;

  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      !placeholderPattern.test(cloudName) &&
      !placeholderPattern.test(apiKey) &&
      !placeholderPattern.test(apiSecret)
  );
};

export async function uploadToCloudinary(
  buffer: Buffer,
  folder: string = "secondcart/products",
  publicId?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        ...(publicId ? { public_id: publicId } : {}),
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
        } else if (!isAllowedProductImageUrl(result.secure_url || "")) {
          reject(new Error("Cloudinary returned an invalid image URL"));
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(buffer);
  });
}

export default cloudinary;
