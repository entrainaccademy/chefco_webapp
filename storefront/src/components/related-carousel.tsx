"use client";

import { useRef } from "react";
import { ProductCard } from "./product-card";
import type { Product } from "@/lib/types";

export function RelatedCarousel({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(amount: number) {
    scrollerRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div ref={scrollerRef} className="flex snap-x gap-4 overflow-x-auto scroll-smooth pb-2 sm:gap-5">
        {products.map((product) => (
          <div key={product._id} className="w-[46%] shrink-0 snap-start sm:w-[220px]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {products.length > 2 && (
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-240)}
            aria-label="Scroll related products left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--primary)] hover:bg-[var(--soft-pink)]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollBy(240)}
            aria-label="Scroll related products right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--primary)] hover:bg-[var(--soft-pink)]"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
