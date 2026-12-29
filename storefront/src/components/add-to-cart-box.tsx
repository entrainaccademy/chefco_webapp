"use client";

import { useState } from "react";
import { useAddToCart } from "./use-add-to-cart";
import type { Product } from "@/lib/types";

export function AddToCartBox({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addToCart = useAddToCart();
  const outOfStock = product.stock <= 0;

  return (
    <div className="purchase-controls">
      <span className="purchase-controls-label">Quantity</span>
      <div className="purchase-quantity">
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="h-12 w-12 text-lg font-bold text-[var(--text-main)] disabled:opacity-40"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
        <button
          type="button"
          disabled={outOfStock || quantity >= product.stock}
          onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          className="h-12 w-12 text-lg font-bold text-[var(--text-main)] disabled:opacity-40"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <button
        type="button"
        disabled={outOfStock}
        onClick={() => {
          addToCart(product, quantity);
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        }}
        className="purchase-add-button"
      >
        {outOfStock ? "Out of stock" : added ? "Added ✓" : "Add to Cart"}
      </button>
    </div>
  );
}
