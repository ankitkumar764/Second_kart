import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const seller = await User.findById(id).select("name location bio profileImage createdAt").lean();
  if (!seller) notFound();
  const products = await Product.find({ seller: id, isAvailable: true }).sort({ createdAt: -1 }).lean();

  return (
    <main className="min-h-screen bg-[#F7F8F7] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-emerald-100">
              {seller.profileImage ? (
                <Image src={seller.profileImage} alt={seller.name} fill className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-bold text-emerald-800">
                  {seller.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-[#171717]">{seller.name}</h1>
              {seller.location && <p className="mt-1 text-sm text-[#777]">{seller.location}</p>}
              {seller.bio && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#555]">{seller.bio}</p>}
              <p className="mt-3 text-xs text-[#777]">
                Member since {new Date(seller.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                {" · "}{products.length} active {products.length === 1 ? "listing" : "listings"}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-[#171717]">Available listings</h2>
          {products.length === 0 ? (
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-sm text-[#777]">
              This seller has no active listings.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <Link key={product._id.toString()} href={`/products/${product._id}`} className="overflow-hidden rounded-lg border border-[#E5E5E5] bg-white hover:border-emerald-700">
                  <div className="relative aspect-square bg-[#F1F1F1]">
                    <Image src={product.imageUrl || product.images[0]} alt={product.title} fill sizes="25vw" className="object-contain p-3" />
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-[#777]">{product.category}</p>
                    <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-[#171717]">{product.title}</h3>
                    <p className="mt-2 font-bold text-[#171717]">₹{product.price.toLocaleString("en-IN")}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
