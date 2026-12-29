"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/state";
import { apiFetch, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/money";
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
    <div className="card p-6">
      <h1 className="text-xl font-bold text-[var(--text-main)]">My Orders</h1>

      <div className="mt-5">
        {error && <ErrorState message={error} />}
        {!error && orders === null && <LoadingState />}
        {!error && orders !== null && orders.length === 0 && (
          <EmptyState title="No orders yet" description="Your placed orders will show up here." />
        )}
        {!error && orders && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order._id}
                href={`/account/orders/${order._id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4 text-sm hover:bg-[var(--section)]"
              >
                <div>
                  <p className="font-semibold text-[var(--text-main)]">#{order.orderNumber}</p>
                  <p className="text-[var(--text-muted)]">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[var(--text-main)]">{formatMoney(order.totalAmount)}</span>
                  <StatusBadge status={order.status} />
                  <span className="text-[var(--text-muted)]">›</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
