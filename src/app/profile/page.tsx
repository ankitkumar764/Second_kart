"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface QuickAction {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export default function ProfilePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [listingsCount, setListingsCount] = useState<number | null>(null);
  const [wishlistCount, setWishlistCount] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?callbackUrl=/profile");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    let isSubscribed = true;

    async function loadStats() {
      try {
        const [listingsRes, wishlistRes] = await Promise.all([
          fetch("/api/my-listings", { headers: { "Cache-Control": "no-cache" } }),
          fetch("/api/wishlist", { headers: { "Cache-Control": "no-cache" } }),
        ]);

        if (isSubscribed && listingsRes.ok) {
          const data = await listingsRes.json();
          if (data.success && Array.isArray(data.listings)) {
            setListingsCount(data.listings.length);
          }
        }
        if (isSubscribed && wishlistRes.ok) {
          const data = await wishlistRes.json();
          if (data.success && Array.isArray(data.wishlist)) {
            setWishlistCount(data.wishlist.length);
          }
        }
      } catch (err) {
        console.error("Failed to load profile stats:", err);
      }
    }

    loadStats();
    return () => {
      isSubscribed = false;
    };
  }, [user]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const initials = (user?.name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const quickActions: QuickAction[] = [
    {
      href: "/my-listings",
      title: "My Listings",
      description: "Edit, mark sold or delete your items",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="w-5 h-5"
        >
          <path d="M21 8v13H3V8" />
          <path d="M1 3h22v5H1z" />
          <path d="M10 12h4" />
        </svg>
      ),
    },
    {
      href: "/wishlist",
      title: "My Wishlist",
      description: "Items you saved for later",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="w-5 h-5"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      ),
    },
    {
      href: "/recently-viewed",
      title: "Recently Viewed",
      description: "Pick up where you left off",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="w-5 h-5"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      href: "/sell",
      title: "Sell an Item",
      description: "Turn unused things into cash",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="w-5 h-5"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      ),
    },
  ];

  if (authLoading || !user) {
    return (
      <main className="min-h-screen bg-[#F5F5F5] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white border border-[#E5E5E5] rounded-xl p-8 animate-pulse space-y-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#EEEEEE]" />
              <div className="space-y-2">
                <div className="h-5 w-40 bg-[#EEEEEE] rounded" />
                <div className="h-3 w-56 bg-[#EEEEEE] rounded" />
              </div>
            </div>
            <div className="h-24 bg-[#EEEEEE] rounded-lg" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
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

        {/* Profile header */}
        <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-[#171717] text-white flex items-center justify-center text-xl font-bold select-none shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[#171717] truncate">
                {user.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#777777] truncate">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="self-start sm:self-auto px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 rounded-md transition-colors"
            >
              Log Out
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#E5E5E5]">
            <Link
              href="/my-listings"
              className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg p-4 hover:border-[#171717]/30 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#777777]">
                My Listings
              </p>
              <p className="text-xl font-bold text-[#171717] mt-0.5">
                {listingsCount === null ? "…" : listingsCount}
              </p>
            </Link>
            <Link
              href="/wishlist"
              className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg p-4 hover:border-[#171717]/30 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#777777]">
                Wishlist Items
              </p>
              <p className="text-xl font-bold text-[#171717] mt-0.5">
                {wishlistCount === null ? "…" : wishlistCount}
              </p>
            </Link>
          </div>
        </section>

        {/* Quick actions */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group bg-white border border-[#E5E5E5] rounded-xl p-5 flex items-start gap-4 hover:border-[#171717]/40 transition-colors shadow-xs"
            >
              <div className="w-10 h-10 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center text-[#171717] shrink-0">
                {action.icon}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#171717] group-hover:underline">
                  {action.title}
                </h2>
                <p className="text-[11px] text-[#777777] mt-0.5">
                  {action.description}
                </p>
              </div>
            </Link>
          ))}
        </section>

        <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 shadow-xs space-y-2">
          <h2 className="text-sm font-semibold text-[#171717]">
            Account & privacy
          </h2>
          <p className="text-xs text-[#777777] leading-relaxed">
            Your email is only shared with buyers/sellers you choose to contact
            from a listing. You can clear your Recently Viewed history anytime.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <Link
              href="/recently-viewed"
              className="text-[#171717] font-medium underline underline-offset-2"
            >
              Manage viewing history
            </Link>
            <Link
              href="/privacy"
              className="text-[#171717] font-medium underline underline-offset-2"
            >
              Privacy policy
            </Link>
            <Link
              href="/terms"
              className="text-[#171717] font-medium underline underline-offset-2"
            >
              Terms of use
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
