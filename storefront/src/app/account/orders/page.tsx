"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/state";
import { apiFetch, resolveAssetUrl, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { getOrderItemImage } from "@/lib/product-images";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ orders: Order[] }>("/user/orders")
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your orders"));
  }, []);

  return (
    <div className="card p-8">
      <h1 className="text-xl font-bold text-[var(--text-main)]">My Orders</h1>

      <div className="mt-5">
        {error && <ErrorState message={error} />}
        {!error && orders === null && <LoadingState />}
        {!error && orders !== null && orders.length === 0 && (
          <EmptyState title="No orders yet" description="Your placed orders will show up here." />
        )}
        {!error && orders && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => {
              const thumbnail = order.items[0] ? getOrderItemImage(order.items[0]) : undefined;
              return (
              <Link
                key={order._id}
                href={`/account/orders/${order._id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4 text-sm hover:bg-[var(--section)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--section)]">
                    {thumbnail ? (
                      <Image src={resolveAssetUrl(thumbnail)} alt="" fill className="object-cover" />
                    ) : null}
                    {order.items.length > 1 && (
                      <span className="absolute bottom-0 right-0 rounded-tl-lg bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        +{order.items.length - 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text-main)]">#{order.orderNumber}</p>
                    <p className="truncate text-[var(--text-muted)]">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-semibold text-[var(--text-main)]">{formatMoney(order.totalAmount)}</span>
                  <StatusBadge status={order.status} />
                  <span className="text-[var(--text-muted)]">›</span>
                </div>
              </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
