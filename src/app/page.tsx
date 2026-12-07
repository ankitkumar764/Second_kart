import { connectDB } from "@/lib/mongodb";
import ProductModel, { IProduct } from "@/models/Product";
import {
  SAMPLE_PRODUCTS,
  getCategoryGroup,
  getCategoryValues,
} from "@/lib/data/products";
import { dbProductToProduct } from "@/lib/products/to-product";
import Marketplace from "@/components/products/Marketplace";
import { Product } from "@/types/product";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const initialCategory = category ? getCategoryGroup(category) : undefined;

  let products: Product[] = [];

  try {
    await connectDB();
    const categoryFilter = initialCategory
      ? { category: { $in: getCategoryValues(initialCategory) } }
      : {};
    const docs = await ProductModel.find({
      isAvailable: true,
      ...categoryFilter,
    })
      .sort({ createdAt: -1 })
      .limit(60)
      .lean<IProduct[]>();
    products = docs.map(dbProductToProduct);
  } catch (err) {
    console.error("Failed to load marketplace products:", err);
  }

  // Keep the demo marketplace populated when the database has no listings yet.
  if (products.length === 0) {
    products = SAMPLE_PRODUCTS;
  }

  return <Marketplace products={products} initialCategory={initialCategory} />;
}
