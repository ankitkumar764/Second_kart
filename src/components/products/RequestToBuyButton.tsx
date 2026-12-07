"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface RequestToBuyButtonProps {
  productId: string;
  sellerEmail?: string;
  isAvailable: boolean;
}

export default function RequestToBuyButton({
  productId,
  sellerEmail,
  isAvailable,
}: RequestToBuyButtonProps) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isAvailable) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        This item is reserved or no longer available.
      </p>
    );
  }

  if (!user) {
    return (
      <div className="space-y-2">
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
          className="flex w-full items-center justify-center rounded-md bg-[#171717] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black"
        >
          Log in to request this item
        </Link>
        <p className="text-center text-xs leading-5 text-[#777777]">
          No payment is collected here. Arrange cash or UPI directly with the
          seller after they accept.
        </p>
      </div>
    );
  }

  if (sellerEmail && user.email.toLowerCase() === sellerEmail.toLowerCase()) {
    return (
      <Link
        href="/my-listings"
        className="flex w-full items-center justify-center rounded-md border border-[#E5E5E5] px-5 py-3 text-sm font-semibold text-[#171717] transition-colors hover:bg-white"
      >
        Manage your listing
      </Link>
    );
  }

  const sendRequest = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not send your request.");
      }
      setRequestId(data.orderId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not send your request."
      );
    } finally {
      setLoading(false);
    }
  };

  if (requestId) {
    return (
      <div className="space-y-2">
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          Request sent to the seller.
        </p>
        <Link
          href="/orders"
          className="inline-flex text-sm font-semibold text-[#171717] underline underline-offset-4"
        >
          View your requests
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={sendRequest}
        disabled={loading}
        className="flex w-full items-center justify-center rounded-md bg-[#171717] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Sending request..." : "Request to Buy"}
      </button>
      <p className="text-center text-xs leading-5 text-[#777777]">
        No payment is collected here. Arrange cash or UPI directly with the
        seller after they accept.
      </p>
      {error && (
        <p role="alert" className="text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
