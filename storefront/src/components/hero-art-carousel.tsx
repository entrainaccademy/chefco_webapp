"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  { src: "/images/chefo-logo-hero.jpeg", alt: "Chefco" },
  { src: "/images/hero-syrups.png", alt: "Flavoured syrups for mojito drinks" },
  { src: "/images/hero-spread.png", alt: "Jar of chocolate spread with hazelnuts" },
  { src: "/images/hero-pastry.png", alt: "Baklava pastry sheets and kunafa dough" },
  { src: "/images/hero-savory-powders.png", alt: "Bowls of savoury seasoning powders" },
];

export function HeroArtCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="hero-art-carousel">
      {slides.map((slide, index) => (
        <div key={slide.src} className={`hero-art-slide ${index === active ? "is-active" : ""}`} aria-hidden={index !== active}>
          <Image src={slide.src} alt={slide.alt} fill sizes="(max-width: 640px) 100vw, 45vw" priority={index === 0} className="object-contain" />
        </div>
      ))}
      <div className="hero-art-dots" aria-label="Choose hero image">
        {slides.map((slide, index) => (
          <button key={slide.src} type="button" aria-label={`Show image ${index + 1}`} aria-current={index === active} onClick={() => setActive(index)} />
        ))}
      </div>
    </div>
  );
}
