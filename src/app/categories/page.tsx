import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import {
  CATEGORIES_LIST,
  SAMPLE_PRODUCTS,
} from "@/lib/data/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Categories | SecondCart",
  description:
    "Explore second-hand books, calculators, laptops, furniture and more by category.",
};

export default async function CategoriesPage() {
  const categories = CATEGORIES_LIST.filter((c) => c !== "All");

  // Count available listings per category (fallback to samples when DB is empty)
  const counts: Record<string, number> = {};

  try {
    await connectDB();
    const grouped = await ProductModel.aggregate<{
      _id: string;
      count: number;
    }>([
      { $match: { isAvailable: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    for (const row of grouped) {
      if (row._id) counts[row._id] = row.count;
    }
  } catch (err) {
    console.error("Failed to load category counts:", err);
  }

  if (Object.keys(counts).length === 0) {
    for (const p of SAMPLE_PRODUCTS) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link
            href="/"
            className="text-xs text-[#777777] hover:text-[#171717] transition-colors inline-flex items-center gap-1.5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-3.5 h-3.5"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Marketplace
          </Link>
        </div>

        <div className="border-b border-[#E5E5E5] pb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Browse Categories
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] mt-1">
            Find exactly what you need for your semester, hostel room or next
            project.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Link
              key={category}
              href={`/?category=${encodeURIComponent(category)}`}
              className="group bg-white border border-[#E5E5E5] rounded-xl p-5 flex items-center justify-between gap-4 hover:border-[#171717]/40 transition-colors shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center text-[#171717] shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="w-5 h-5"
                  >
                    <path d="M20 7h-7l-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#171717] truncate group-hover:underline">
                    {category}
                  </h2>
                  <p className="text-[11px] text-[#777777]">
                    {counts[category] || 0}{" "}
                    {(counts[category] || 0) === 1 ? "listing" : "listings"}
                  </p>
                </div>
              </div>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4 text-[#AAAAAA] group-hover:text-[#171717] transition-colors shrink-0"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          ))}
        </div>

        <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 text-center space-y-3 shadow-xs">
          <h2 className="text-base font-semibold text-[#171717]">
            Can&apos;t find your category?
          </h2>
          <p className="text-xs text-[#777777] max-w-md mx-auto">
            List your item anyway and describe it well &mdash; buyers can still
            find it through search.
          </p>
          <Link
            href="/sell"
            className="inline-flex items-center justify-center px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-md transition-colors"
          >
            Sell an Item
          </Link>
        </div>
      </div>
    </main>
  );
}
