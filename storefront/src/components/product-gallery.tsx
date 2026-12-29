"use client";

import { useState } from "react";
import Image from "next/image";
import { resolveAssetUrl } from "@/lib/api";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="product-gallery-main">
        <div className="product-gallery-empty">Product image coming soon</div>
      </div>
    );
  }

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        <Image src={resolveAssetUrl(images[active]!)} alt={name} fill sizes="(max-width: 768px) 100vw, 55vw" className="object-contain" priority />
      </div>

      {images.length > 0 && (
        <div className="product-gallery-thumbs">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1} of ${name}`}
              aria-current={active === i}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-[var(--section)] ${active === i ? "border-[var(--primary)]" : "border-transparent"}`}
            >
              <Image src={resolveAssetUrl(src)} alt="" fill sizes="80px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
