"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const posters = [
  { title: "Pour something good.", image: "/images/hero-syrups.png", href: "/products?search=syrup", action: "Shop syrups", tone: "syrup" },
  { title: "The dessert shelf.", image: "/images/category-desserts.png", href: "/products?search=spread", action: "Explore desserts", tone: "dessert" },
  { title: "Season it your way.", image: "/images/hero-savory-powders.png", href: "/products?search=powder", action: "Shop premixes", tone: "savoury" },
];

export function PosterCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % posters.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  function move(direction: number) {
    setActive((index) => (index + direction + posters.length) % posters.length);
  }

  return (
    <section className="page-container poster-section" aria-label="Shop highlights">
      <div className="poster-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
        {posters.map((poster, index) => (
          <div key={poster.tone} className={`poster-slide poster-${poster.tone}${index === active ? " is-active" : ""}`} aria-hidden={index !== active}>
            <div className="poster-copy">
              <h2>{poster.title}</h2>
              <Link href={poster.href} tabIndex={index === active ? 0 : -1}>{poster.action} <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="poster-visual"><Image src={poster.image} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-contain" /></div>
            <span className="poster-number" aria-hidden="true">0{index + 1}</span>
          </div>
        ))}
        <div className="poster-controls">
          <span className="poster-count">0{active + 1} / 0{posters.length}</span>
          <div className="poster-progress" aria-hidden="true"><span key={`${active}-${paused}`} className={paused ? "is-paused" : ""} /></div>
          <button type="button" onClick={() => move(-1)} aria-label="Previous poster">‹</button>
          <button type="button" onClick={() => move(1)} aria-label="Next poster">›</button>
        </div>
      </div>
    </section>
  );
}
