"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { ErrorState, LoadingState } from "@/components/state";
import { apiFetch, resolveAssetUrl, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { getOrderItemImage } from "@/lib/product-images";
import type { Order } from "@/lib/types";

export function OrderDetailView({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    apiFetch<{ order: Order }>(`/user/orders/${id}`)
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load this order"));
  }, [id]);

  async function cancel() {
    if (!order || !window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const data = await apiFetch<{ order: Order }>(`/user/orders/${order._id}/cancel`, { method: "PATCH" });
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this order");
    } finally {
      setCancelling(false);
    }
  }

  if (error) return <ErrorState message={error} />;
  if (!order) return <LoadingState />;

  return (
    <div className="card p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-main)]">Order #{order.orderNumber}</h1>
          <p className="text-sm text-[var(--text-muted)]">
            {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Delivery address</p>
          <p className="mt-1 whitespace-pre-line text-sm text-[var(--text-main)]">{order.customer.address || "Not provided"}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Total</p>
          <p className="mt-1 text-lg font-bold text-[var(--primary)]">{formatMoney(order.totalAmount)}</p>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Items</p>
        <div className="mt-3 space-y-3">
          {order.items.map((item) => {
            const image = getOrderItemImage(item);
            return (
              <div key={item.product} className="flex items-center gap-3 text-sm">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--section)]">
                  {image ? <Image src={resolveAssetUrl(image)} alt="" fill className="object-cover" /> : null}
                </div>
                <span className="flex-1 text-[var(--text-muted)]">{item.name} × {item.quantity}</span>
                <span className="font-semibold text-[var(--text-main)]">{formatMoney(item.price * item.quantity)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {order.status === "pending" && (
        <button
          type="button"
          onClick={cancel}
          disabled={cancelling}
          className="mt-6 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-[var(--error)] hover:bg-[#fdeceb] disabled:opacity-50"
        >
          {cancelling ? "Cancelling…" : "Cancel order"}
        </button>
      )}
    </div>
  );
}
