"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { resolveAssetUrl } from "@/lib/api";
import { formatMoney, formatPackSize } from "@/lib/money";

function EmptyCartIcon() {
  return <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17 23h10l8 43h40l8-32H31" /><path d="M38 54h37" /><circle cx="43" cy="76" r="4" /><circle cx="71" cy="76" r="4" />
  </svg>;
}

export default function CartPage() {
  const { lines, totalItems, subtotal, updateQuantity, removeItem } = useCart();
  const hasStockIssue = lines.some((line) => line.quantity > line.stock);

  return (
    <div className={`page-container cart-page${lines.length === 0 ? " cart-page-empty" : ""}`}>
      {lines.length > 0 && <div className="cart-heading"><h1>Your cart</h1><span>{totalItems} {totalItems === 1 ? "item" : "items"}</span></div>}

      {lines.length === 0 ? (
        <section className="cart-empty">
          <div className="cart-empty-icon"><EmptyCartIcon /></div>
          <h2>Your cart is empty.</h2>
          <Link href="/products" className="cart-checkout">Shop products</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {lines.map((line) => {
              const pack = formatPackSize(line.packSize, line.packUnit);
              return <article key={line.productId} className="cart-item">
                <div className="cart-item-image">{line.image && <Image src={resolveAssetUrl(line.image)} alt="" fill sizes="(max-width: 640px) 92px, 120px" className="object-contain" />}</div>
                <div className="cart-item-info">
                  <h2>{line.name}</h2>
                  {pack && <p>{pack} per pack</p>}
                  {line.quantity > line.stock && <p className="cart-stock-error">Only {line.stock} available. Reduce quantity or remove this item.</p>}
                  <div className="cart-item-controls">
                    <div className="cart-quantity">
                      <button type="button" onClick={() => updateQuantity(line.productId, line.quantity - 1)} aria-label={`Decrease quantity of ${line.name}`}>−</button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" disabled={line.quantity >= line.stock} onClick={() => updateQuantity(line.productId, line.quantity + 1)} aria-label={`Increase quantity of ${line.name}`}>+</button>
                    </div>
                    <button type="button" onClick={() => removeItem(line.productId)} className="cart-remove">Remove</button>
                  </div>
                </div>
                <strong className="cart-item-price">{formatMoney(line.price * line.quantity)}</strong>
              </article>;
            })}
          </section>

          <aside className="cart-summary">
            <h2>Order summary</h2>
            <div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
            <div className="cart-summary-total"><span>Total</span><strong>{formatMoney(subtotal)}</strong></div>
            {hasStockIssue ? <p className="cart-summary-error">Update your cart before checkout.</p> : <Link href="/checkout" className="cart-checkout">Checkout</Link>}
            <Link href="/products" className="cart-continue">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
