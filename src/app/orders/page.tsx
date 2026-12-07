"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { OrderStatus, OrderSummary } from "@/types/order";

type OrderView = "incoming" | "outgoing";

const STATUS_LABELS: Record<OrderStatus, string> = {
  requested: "Awaiting response",
  accepted: "Accepted - arrange pickup",
  rejected: "Declined",
  cancelled: "Cancelled",
  completed: "Exchange completed",
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  requested: "border-amber-200 bg-amber-50 text-amber-800",
  accepted: "border-blue-200 bg-blue-50 text-blue-800",
  rejected: "border-red-200 bg-red-50 text-red-700",
  cancelled: "border-neutral-200 bg-neutral-100 text-neutral-700",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [view, setView] = useState<OrderView>("outgoing");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) {
        if (response.status === 401) {
          router.push("/login?callbackUrl=/orders");
          return;
        }
        throw new Error(data.message || "Failed to load requests.");
      }
      setOrders(data.orders);
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load requests."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?callbackUrl=/orders");
    } else if (user) {
      const timer = window.setTimeout(() => {
        void loadOrders();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [authLoading, user, router, loadOrders]);

  const updateOrder = async (
    orderId: string,
    status: OrderStatus,
    successMessage: string
  ) => {
    setActionId(orderId);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update this request.");
      }
      setNotice(successMessage);
      await loadOrders();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Could not update this request."
      );
    } finally {
      setActionId(null);
    }
  };

  const visibleOrders = orders.filter((order) =>
    view === "incoming"
      ? order.seller._id === user?.id
      : order.buyer._id === user?.id
  );

  if (authLoading || (!user && !error)) {
    return (
      <main className="mx-auto min-h-[50vh] w-full max-w-5xl px-4 py-16 text-center text-sm text-[#777777]">
        Loading your requests...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#777777] transition-colors hover:text-[#171717]"
        >
          <span aria-hidden="true">←</span>
          Back to Marketplace
        </Link>

        <div className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              Orders & Requests
            </h1>
            <p className="mt-1 text-sm text-[#777777]">
              Coordinate your campus exchange directly with the other student.
            </p>
          </div>
          <div className="flex rounded-lg border border-[#E5E5E5] bg-white p-1">
            {(["outgoing", "incoming"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setView(tab)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  view === tab
                    ? "bg-[#171717] text-white"
                    : "text-[#777777] hover:text-[#171717]"
                }`}
              >
                {tab === "outgoing" ? "My requests" : "Incoming"}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
          SecondCart does not collect payment. After a seller accepts, agree on
          pickup and pay them directly in person.
        </div>

        {(error || notice) && (
          <p
            role={error ? "alert" : "status"}
            className={`rounded-lg border px-4 py-3 text-sm ${
              error
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {error || notice}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-[#777777]">
            Loading requests...
          </p>
        ) : visibleOrders.length === 0 ? (
          <div className="rounded-xl border border-[#E5E5E5] bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-[#171717]">
              {view === "outgoing"
                ? "No purchase requests yet"
                : "No incoming requests"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#777777]">
              {view === "outgoing"
                ? "Browse the marketplace and request an item you like."
                : "Requests for your listings will show up here."}
            </p>
            {view === "outgoing" && (
              <Link
                href="/categories"
                className="mt-5 inline-flex rounded-full bg-[#171717] px-5 py-2.5 text-sm font-medium text-white hover:bg-black"
              >
                Browse categories
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order) => {
              const isSeller = order.seller._id === user?.id;
              const otherPerson = isSeller ? order.buyer : order.seller;
              const isWorking = actionId === order._id;

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white shadow-xs"
                >
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-lg bg-[#F1F1F1] sm:h-24 sm:w-24">
                      <Image
                        src={order.productImage || "/file.svg"}
                        alt={order.productTitle}
                        fill
                        sizes="96px"
                        className="object-contain p-2"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-[#171717]">
                          {order.productTitle}
                        </h2>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[order.status]}`}
                        >
                          {order.status === "requested" && isSeller
                            ? "Awaiting your response"
                            : order.status === "requested"
                              ? "Awaiting seller"
                              : STATUS_LABELS[order.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-lg font-bold text-[#171717]">
                        ₹{order.price.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-1 text-sm text-[#777777]">
                        {isSeller ? "Requested by" : "Seller"}: {otherPerson.name}
                        {" · "}
                        Pickup: {order.location}
                      </p>
                      {(order.status === "accepted" ||
                        order.status === "completed") && (
                        <p className="mt-1 text-sm text-[#555555]">
                          Contact:{" "}
                          <a
                            href={`mailto:${otherPerson.email}`}
                            className="font-medium underline underline-offset-2"
                          >
                            {otherPerson.email}
                          </a>
                        </p>
                      )}
                      <p className="mt-1 text-xs text-[#999999]">
                        Requested{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                      {isSeller && order.status === "requested" && (
                        <>
                          <button
                            type="button"
                            disabled={isWorking}
                            onClick={() =>
                              updateOrder(
                                order._id,
                                "accepted",
                                "Request accepted. Coordinate pickup with the buyer."
                              )
                            }
                            className="rounded-md bg-[#171717] px-3 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-60"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={isWorking}
                            onClick={() =>
                              updateOrder(order._id, "rejected", "Request declined.")
                            }
                            className="rounded-md border border-[#E5E5E5] px-3 py-2 text-sm font-medium text-[#555555] hover:bg-[#F5F5F5] disabled:opacity-60"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {!isSeller && order.status === "requested" && (
                        <button
                          type="button"
                          disabled={isWorking}
                          onClick={() =>
                            updateOrder(order._id, "cancelled", "Request cancelled.")
                          }
                          className="rounded-md border border-[#E5E5E5] px-3 py-2 text-sm font-medium text-[#555555] hover:bg-[#F5F5F5] disabled:opacity-60"
                        >
                          Cancel request
                        </button>
                      )}
                      {order.status === "accepted" && (
                        <>
                          <button
                            type="button"
                            disabled={isWorking}
                            onClick={() =>
                              updateOrder(
                                order._id,
                                "completed",
                                "Exchange marked as complete."
                              )
                            }
                            className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
                          >
                            Mark exchanged
                          </button>
                          <button
                            type="button"
                            disabled={isWorking}
                            onClick={() =>
                              updateOrder(
                                order._id,
                                "cancelled",
                                "Reservation cancelled. The item is available again."
                              )
                            }
                            className="rounded-md border border-[#E5E5E5] px-3 py-2 text-sm font-medium text-[#555555] hover:bg-[#F5F5F5] disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
