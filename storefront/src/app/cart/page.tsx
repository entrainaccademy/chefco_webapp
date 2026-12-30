"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { EmptyState } from "@/components/state";
import { resolveAssetUrl } from "@/lib/api";
import { formatMoney, formatPackSize } from "@/lib/money";

export default function CartPage() {
  const { lines, subtotal, updateQuantity, removeItem } = useCart();
  const hasStockIssue = lines.some((line) => line.quantity > line.stock);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">Your Cart</h1>

      {lines.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="Your cart is empty" description="Browse our products and add something tasty." />
          <div className="mt-6 text-center">
            <Link href="/products" className="btn btn-primary">Shop products</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {lines.map((line) => {
              const pack = formatPackSize(line.packSize, line.packUnit);
              return (
                <div key={line.productId} className="card flex gap-4 p-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--section)]">
                    {line.image && <Image src={resolveAssetUrl(line.image)} alt={line.name} fill className="object-cover" />}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="font-semibold text-[var(--text-main)]">{line.name}</p>
                    {pack && <p className="text-xs text-[var(--text-muted)]">{pack}</p>}
                    <p className="mt-1 font-bold text-[var(--primary)]">{formatMoney(line.price)}</p>
                    {line.quantity > line.stock && <p className="mt-1 text-xs font-semibold text-[var(--error)]">Only {line.stock} available. Reduce quantity or remove this item.</p>}

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center overflow-hidden rounded-full border border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                          className="h-9 w-9 font-bold text-[var(--primary)]"
                          aria-label={`Decrease quantity of ${line.name}`}
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{line.quantity}</span>
                        <button
                          type="button"
                          disabled={line.quantity >= line.stock}
                          onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                          className="h-9 w-9 font-bold text-[var(--primary)] disabled:opacity-40"
                          aria-label={`Increase quantity of ${line.name}`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(line.productId)}
                        className="text-sm font-semibold text-[var(--error)]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card h-fit p-6">
            <h2 className="text-lg font-bold text-[var(--text-main)]">Order Summary</h2>
            <div className="mt-4 flex justify-between text-sm text-[var(--text-muted)]">
              <span>Subtotal</span>
              <span className="font-semibold text-[var(--text-main)]">{formatMoney(subtotal)}</span>
            </div>
            <div className="mt-6 border-t border-[var(--border)] pt-4">
              {hasStockIssue ? <p className="text-sm text-[var(--error)]">Update your cart before checkout.</p> : <Link href="/checkout" className="btn btn-primary w-full">Checkout</Link>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
