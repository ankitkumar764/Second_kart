import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import {
  CATEGORY_GROUPS,
  SAMPLE_PRODUCTS,
  getCategoryGroup,
} from "@/lib/data/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Categories | SecondCart",
  description:
    "Explore second-hand books, calculators, laptops, furniture and more by category.",
};

export default async function CategoriesPage() {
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
      const category = row._id ? getCategoryGroup(row._id) : undefined;
      if (category) counts[category] = (counts[category] || 0) + row.count;
    }
  } catch (err) {
    console.error("Failed to load category counts:", err);
  }

  if (Object.keys(counts).length === 0) {
    for (const p of SAMPLE_PRODUCTS) {
      const category = getCategoryGroup(p.category);
      if (category) counts[category] = (counts[category] || 0) + 1;
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#777777] transition-colors hover:text-[#171717]"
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

        <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#e8ebe3]">
          <div className="grid min-h-[300px] items-center gap-7 p-7 sm:p-10 md:grid-cols-[1fr_0.9fr] md:p-12">
            <div className="relative z-10 max-w-xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#747961]">
                Good finds, passed forward
              </p>
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-[#20231c] sm:text-5xl">
                Make room for
                <br />
                <span className="font-serif italic font-normal">what&apos;s next.</span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-[#65695e] sm:text-base">
                From semester essentials to hostel upgrades, find pre-loved
                favourites ready for their next chapter.
              </p>
              <a
                href="#categories"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#24271f] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#414637]"
              >
                Explore categories
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </a>
            </div>

            <div className="relative h-52 overflow-hidden rounded-3xl sm:h-64 md:h-full md:min-h-64">
              <Image
                src="https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=85"
                alt="Books and study essentials ready for a new semester"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              <span className="absolute bottom-5 left-5 rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                A better way to find your next
              </span>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
        </section>

        <section id="categories" className="scroll-mt-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a8a72]">
                Browse by interest
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl">
                Find your kind of good
              </h2>
            </div>
            <p className="hidden pb-1 text-sm text-[#777777] sm:block">
              {CATEGORY_GROUPS.length} ways to find a favourite
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_GROUPS.map((category) => (
              <Link
                key={category.name}
                href={`/?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-[#e9e7e1] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c9cabb] hover:shadow-lg"
              >
                <div className="relative aspect-[1.65] overflow-hidden bg-[#eeede8]">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80" />
                  <span className="absolute bottom-4 left-4 rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                    {counts[category.name] || 0}{" "}
                    {(counts[category.name] || 0) === 1
                      ? "listing"
                      : "listings"}
                  </span>
                  <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#24271f] shadow-sm transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M7 17 17 7M7 7h10v10" />
                    </svg>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-[#20211d]">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#77796f]">
                      {category.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-3xl border border-[#e9e7e1] bg-white px-6 py-9 text-center sm:px-10">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f1f1eb] text-[#77796f]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M12 5v14m-7-7h14" />
            </svg>
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[#20211d]">
              Your next favourite could be missing
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#77796f]">
              Can&apos;t find your category? List your item anyway and buyers
              can still discover it through search.
            </p>
          </div>
          <Link
            href="/sell"
            className="inline-flex items-center justify-center rounded-full bg-[#24271f] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#414637]"
          >
            Sell an Item
          </Link>
        </section>
      </div>
    </main>
  );
}
