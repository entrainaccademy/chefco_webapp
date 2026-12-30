"use client";

import Image from "next/image";
import { useState } from "react";

export function CategoryImage({ src, fallback, uploaded }: { src: string; fallback: string; uploaded: boolean }) {
  const [current, setCurrent] = useState(src);
  const showingFallback = current === fallback;

  return <Image
    src={current}
    alt=""
    fill
    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw"
    unoptimized={uploaded && !showingFallback}
    className={showingFallback ? "object-contain featured-category-art" : "object-cover"}
    onError={() => { if (!showingFallback) setCurrent(fallback); }}
  />;
}
