import { IProduct } from "@/models/Product";
import { Product } from "@/types/product";

/**
 * Maps a MongoDB Product document to the lightweight `Product` shape
 * used by the marketplace UI.
 */
export function dbProductToProduct(doc: IProduct): Product {
  return {
    id: (doc._id as unknown as { toString(): string }).toString(),
    name: doc.title,
    description: doc.description,
    price: doc.price,
    originalPrice: doc.originalPrice,
    condition: doc.condition as Product["condition"],
    category: doc.category,
    location: doc.location,
    imageUrl: doc.imageUrl || doc.images?.[0] || "",
    isWishlisted: false,
    isVerifiedSeller: doc.isVerifiedSeller,
    postedAt: new Date(doc.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    sellerName: doc.sellerName,
    sellerCampus: doc.sellerCampus,
  };
}
