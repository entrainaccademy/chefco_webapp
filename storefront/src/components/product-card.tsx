"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatMoney, formatPackSize } from "@/lib/money";
import { resolveAssetUrl } from "@/lib/api";
import { getProductImages } from "@/lib/product-images";
import { useAddToCart } from "./use-add-to-cart";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const addToCart = useAddToCart();
  const pack = formatPackSize(product.packSize, product.packUnit);
  const image = getProductImages(product)[0];
  const available = product.stock > 0;

  function add() {
    addToCart(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className="card product-card group flex flex-col overflow-hidden transition">
      <Link href={`/products/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-square w-full bg-[var(--section)]">
          {image ? <Image src={resolveAssetUrl(image)} alt={product.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition group-hover:scale-105" /> : <div className="product-card-placeholder"><span>{product.name}</span></div>}
          {!available && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[var(--error)]">Out of stock</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-semibold text-[var(--text-main)] hover:text-[var(--primary)]">{product.name}</Link>
        {pack && <p className="text-xs text-[var(--text-muted)]">{pack}</p>}
        <p className="mt-2 text-base font-bold text-[var(--primary)]">{formatMoney(product.price)}</p>
        <button type="button" onClick={add} disabled={!available} className="mt-3 flex min-h-10 items-center justify-center rounded-full bg-[#342d26] px-3 text-xs font-semibold text-white transition hover:bg-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-45">
          {!available ? "Unavailable" : added ? "Added ✓" : "Add to cart  +"}
        </button>
      </div>
    </article>
  );
}
