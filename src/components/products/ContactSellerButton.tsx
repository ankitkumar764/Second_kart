"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface ContactSellerButtonProps {
  sellerName?: string;
  sellerEmail?: string;
  productName: string;
}

export default function ContactSellerButton({
  sellerName,
  sellerEmail,
  productName,
}: ContactSellerButtonProps) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const copyEmail = async () => {
    if (!sellerEmail) return;
    try {
      await navigator.clipboard.writeText(sellerEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can fail (permissions / insecure context) — user can still select the text.
    }
  };

  const isOwnListing = Boolean(
    user && sellerEmail && user.email.toLowerCase() === sellerEmail.toLowerCase()
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex-1 flex items-center justify-center gap-2 bg-[#171717] hover:bg-black text-white text-sm font-medium px-6 py-3 rounded-md transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#171717]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4 shrink-0"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Contact Seller
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-[#E5E5E5] max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
              <div>
                <h2
                  id="contact-modal-title"
                  className="text-base font-bold text-[#171717]"
                >
                  Contact Seller
                </h2>
                <p className="text-[11px] text-[#777777] mt-0.5 line-clamp-1">
                  {productName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close contact dialog"
                className="text-[#777777] hover:text-[#171717] p-1 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {!user ? (
              <>
                <p className="text-xs text-[#777777] leading-relaxed">
                  Log in or create an account to contact the seller about this
                  item.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
                    className="w-full py-2.5 px-4 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-md transition-colors text-center"
                  >
                    Log In
                  </Link>
                  <Link
                    href={`/signup?callbackUrl=${encodeURIComponent(pathname)}`}
                    className="w-full py-2.5 px-4 border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[#171717] text-xs font-semibold rounded-md transition-colors text-center"
                  >
                    Create an Account
                  </Link>
                </div>
              </>
            ) : isOwnListing ? (
              <>
                <p className="text-xs text-[#777777] leading-relaxed">
                  This is your own listing. You can manage it from your
                  dashboard.
                </p>
                <Link
                  href="/my-listings"
                  className="w-full py-2.5 px-4 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-md transition-colors text-center block"
                >
                  Go to My Listings
                </Link>
              </>
            ) : sellerEmail ? (
              <>
                <div className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg p-3.5">
                  <p className="text-[11px] text-[#777777]">Seller</p>
                  <p className="text-sm font-semibold text-[#171717]">
                    {sellerName || "Student Seller"}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] text-[#777777]">
                    Send an email introducing yourself and asking about
                    availability, condition and pickup location.
                  </p>
                  <p className="text-sm font-medium text-[#171717] break-all bg-white border border-[#E5E5E5] rounded-md px-3 py-2">
                    {sellerEmail}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <a
                    href={`mailto:${sellerEmail}?subject=${encodeURIComponent(
                      `Question about "${productName}" on SecondCart`
                    )}`}
                    className="flex-1 py-2.5 px-4 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-md transition-colors text-center"
                  >
                    Send Email
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="flex-1 py-2.5 px-4 border border-[#E5E5E5] hover:bg-[#F5F5F5] text-[#171717] text-xs font-semibold rounded-md transition-colors"
                  >
                    {copied ? "Copied!" : "Copy Email"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-[#777777] leading-relaxed">
                  Contact details aren&apos;t available for this demo listing.
                  Browse the marketplace for listings from real sellers.
                </p>
                <Link
                  href="/"
                  className="w-full py-2.5 px-4 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-md transition-colors text-center block"
                >
                  Browse Marketplace
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
