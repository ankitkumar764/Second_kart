"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProductGrid from "@/components/products/ProductGrid";
import ProductFilters from "@/components/products/ProductFilters";
import ProductToolbar from "@/components/products/ProductToolbar";
import { CATEGORIES_LIST } from "@/lib/data/products";
import { FilterState, Product, SortOption } from "@/types/product";

const INITIAL_FILTERS: FilterState = {
  category: "All",
  priceRange: "all",
  condition: "All",
  location: "All",
  onlyVerified: false,
  searchQuery: "",
};

export default function Home() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      const urlSearch = typeof window === "undefined"
        ? ""
        : new URLSearchParams(window.location.search).get("search")?.trim() || "";
      const searchQuery = filters.searchQuery.trim() || urlSearch;
      if (searchQuery) params.set("search", searchQuery);
      if (filters.category !== "All") params.set("category", filters.category);
      if (filters.condition !== "All") params.set("condition", filters.condition);
      if (filters.location !== "All") params.set("location", filters.location);
      if (filters.priceRange === "under-500") params.set("maxPrice", "499");
      if (filters.priceRange === "500-1500") {
        params.set("minPrice", "500");
        params.set("maxPrice", "1500");
      }
      if (filters.priceRange === "1500-5000") {
        params.set("minPrice", "1501");
        params.set("maxPrice", "5000");
      }
      if (filters.priceRange === "above-5000") params.set("minPrice", "5000");
      params.set("sort", sortOption);
      params.set("limit", "48");

      try {
        const res = await fetch(`/api/products?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Failed to load products.");
        setProducts(
          data.products.map((p: {
            _id: string;
            title: string;
            description: string;
            price: number;
            originalPrice?: number;
            condition: Product["condition"];
            category: string;
            location: string;
            imageUrl?: string;
            images?: string[];
            sellerName?: string;
            sellerCampus?: string;
            isVerifiedSeller?: boolean;
            createdAt: string;
          }) => ({
            id: p._id,
            name: p.title,
            description: p.description,
            price: p.price,
            originalPrice: p.originalPrice,
            condition: p.condition,
            category: p.category,
            location: p.location,
            imageUrl: p.imageUrl || p.images?.[0] || "",
            isVerifiedSeller: p.isVerifiedSeller,
            sellerName: p.sellerName,
            sellerCampus: p.sellerCampus,
            postedAt: new Date(p.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            }),
          }))
        );
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [filters, sortOption]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "All") count++;
    if (filters.priceRange !== "all") count++;
    if (filters.condition !== "All") count++;
    if (filters.location !== "All") count++;
    if (filters.onlyVerified) count++;
    if (filters.searchQuery.trim()) count++;
    return count;
  }, [filters]);

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSortOption("newest");
  };

  return (
    <main className="min-h-screen bg-[#F7F8F7]">
      <section className="bg-white border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">SecondCart Marketplace</p>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[#171717]">
              Quality second-hand essentials, right on campus.
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#777777]">
              Buy and sell textbooks, electronics, furniture, and everyday student essentials.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sell" className="rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                Sell an item
              </Link>
              <a href="#marketplace" className="rounded-md border border-[#D5D5D5] bg-white px-5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F5F5F5]">
                Browse products
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 overflow-x-auto">
          <div className="flex min-w-max gap-2">
            {CATEGORIES_LIST.filter((category) => category !== "All").map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, category }))}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  filters.category === category
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-[#E5E5E5] bg-white text-[#555] hover:border-emerald-700"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div id="marketplace" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">Explore marketplace</h2>
          <p className="mt-1 text-sm text-[#777777]">Recently added listings from verified students.</p>
        </div>
        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
          <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
            <ProductFilters filters={filters} onFilterChange={(change) => setFilters((prev) => ({ ...prev, ...change }))} onResetFilters={resetFilters} />
          </aside>
          <div className="min-w-0 flex-1 space-y-6">
            <ProductToolbar
              totalCount={products.length}
              sortOption={sortOption}
              onSortChange={setSortOption}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
              activeFilterCount={activeFilterCount}
              searchQuery={filters.searchQuery}
              onSearchChange={(searchQuery) => setFilters((prev) => ({ ...prev, searchQuery }))}
              filters={filters}
              onFilterChange={(change) => setFilters((prev) => ({ ...prev, ...change }))}
              onResetFilters={resetFilters}
            />
            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="animate-pulse rounded-lg border border-[#E5E5E5] bg-white p-3">
                    <div className="aspect-square rounded-md bg-[#ECECEC]" />
                    <div className="mt-3 h-3 w-1/3 rounded bg-[#ECECEC]" />
                    <div className="mt-2 h-4 w-3/4 rounded bg-[#ECECEC]" />
                  </div>
                ))}
              </div>
            ) : (
              <ProductGrid products={products} viewMode={viewMode} onResetFilters={resetFilters} />
            )}
          </div>
        </div>
      </div>

      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xs bg-white p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="font-semibold text-[#171717]">Filters</h3>
              <button type="button" onClick={() => setIsMobileFiltersOpen(false)} aria-label="Close filters" className="text-sm">Close</button>
            </div>
            <ProductFilters filters={filters} onFilterChange={(change) => setFilters((prev) => ({ ...prev, ...change }))} onResetFilters={resetFilters} />
          </div>
        </div>
      )}
    </main>
  );
}
