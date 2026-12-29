"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch, resolveAssetUrl } from "@/lib/api";
import { LoadingState, ErrorState } from "@/components/state";
import { formatMoney } from "@/lib/money";
import type { Order, Product } from "@/lib/types";

export function OrderPlacedView({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ order: Order }>(`/user/orders/${id}`)
      .then(async (data) => {
        setOrder(data.order);
        const found = await Promise.all(
          data.order.items.slice(0, 5).map((item) =>
            apiFetch<{ product: Product }>(`/user/products/${item.product}`).then((p) => p.product.images[0]).catch(() => undefined),
          ),
        );
        setImages(found.filter((src): src is string => Boolean(src)));
      })
      .catch(() => setError("Could not load your order"));
  }, [id]);

  if (error) return <div className="mx-auto max-w-lg px-4 py-14"><ErrorState message={error} /></div>;
  if (!order) return <LoadingState />;

  return (
    <div className="mx-auto max-w-lg px-4 py-14 text-center sm:px-6">
      <div className="card gradient-bg mx-auto flex max-w-sm flex-col items-center gap-3 p-8">
        <CheckIcon />
        <p className="text-xl font-bold text-[var(--on-gradient)]">Your order has been placed!</p>
        <p className="text-sm text-[var(--on-gradient)]/90">Order #{order.orderNumber}</p>
      </div>

      {images.length > 0 && (
        <div className="relative mx-auto mt-8 h-28 w-full max-w-xs">
          {images.map((src, i) => (
            <div
              key={src + i}
              className="absolute left-1/2 top-0 h-24 w-24 overflow-hidden rounded-2xl border-4 border-white shadow-lg"
              style={{ transform: `translateX(-50%) rotate(${(i - (images.length - 1) / 2) * 12}deg)`, zIndex: images.length - i }}
            >
              <Image src={resolveAssetUrl(src)} alt="" fill className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <section className="card mt-14 p-6 text-left">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Order summary</h2>
        <div className="mt-3 space-y-2 text-sm">
          {order.items.map((item) => (
            <div key={item.product} className="flex justify-between text-[var(--text-muted)]">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-semibold text-[var(--text-main)]">{formatMoney(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between border-t border-[var(--border)] pt-3 text-base font-bold text-[var(--text-main)]">
          <span>Total</span>
          <span>{formatMoney(order.totalAmount)}</span>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/account/orders" className="btn btn-soft">My Orders</Link>
        <Link href="/products" className="btn btn-primary">Continue Shopping</Link>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--on-gradient)" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12.5l2.5 2.5L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
