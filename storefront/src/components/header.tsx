"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "./auth-context";
import { useCart } from "./cart-context";
import type { Category } from "@/lib/types";
import { uniqueCategories } from "@/lib/unique-categories";

export function Header() {
  const { customer } = useAuth();
  const { totalItems } = useCart();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const categoriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/user/categories").then((data) => setCategories(uniqueCategories(data.categories))).catch(() => {});
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (categoriesRef.current && !categoriesRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    router.push(search.trim() ? `/products?search=${encodeURIComponent(search.trim())}` : "/products");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--page)]/95 backdrop-blur">
        <div className="page-container flex items-center gap-4 py-3">
          <Link href="/" className="shrink-0" aria-label="Chefco home">
            <Image src="/chefco-logo.jpeg" alt="Chefco Culinary Solutions" width={166} height={59} priority className="h-auto w-[125px] sm:w-[166px] mix-blend-multiply" />
          </Link>

          <nav className="site-nav ml-8 hidden items-center gap-7 text-sm font-medium text-[var(--text-main)] md:flex">
            <Link href="/" className="hover:text-[var(--primary)]">Home</Link>
            <Link href="/products" className="hover:text-[var(--primary)]">Products</Link>

            <div ref={categoriesRef} className="relative">
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                aria-expanded={categoriesOpen}
                className="flex items-center gap-1 hover:text-[var(--primary)]"
              >
                Categories
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${categoriesOpen ? "rotate-180" : ""}`}>
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {categoriesOpen && (
                <div className="absolute left-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-[var(--border)] bg-white py-2 shadow-lg">
                  {categories.length === 0 ? (
                    <p className="px-4 py-2 text-sm text-[var(--text-muted)]">No categories yet</p>
                  ) : (
                    categories.map((c) => (
                      <Link
                        key={c._id}
                        href={`/products?category=${c.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="block px-4 py-2 text-sm text-[var(--text-main)] hover:bg-[var(--section)] hover:text-[var(--primary)]"
                      >
                        {c.name}
                      </Link>
                    ))
                  )}
                  <Link
                    href="/products"
                    onClick={() => setCategoriesOpen(false)}
                    className="mt-1 block border-t border-[var(--border)] px-4 pt-2 text-sm font-semibold text-[var(--primary)]"
                  >
                    All products
                  </Link>
                </div>
              )}
            </div>

            <Link href="/about" className="hover:text-[var(--primary)]">About</Link>
            <Link href="/contact" className="hover:text-[var(--primary)]">Contact Us</Link>
          </nav>

          <form onSubmit={onSearch} className="site-search ml-auto hidden flex-1 max-w-sm sm:flex">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="search"
              placeholder="Search products"
              aria-label="Search products"
              className="field h-11 rounded-full"
            />
          </form>

          <div className="ml-auto flex items-center gap-3 sm:ml-0">
            <Link href={customer ? "/account" : "/login"} aria-label="Account" className="rounded-full p-2 hover:bg-[var(--soft-pink)]">
              <UserIcon />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative rounded-full p-2 hover:bg-[var(--soft-pink)]">
              <CartIcon />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--border)] bg-white py-2 md:hidden">
        <Link href="/" className="flex flex-col items-center gap-1 px-3 text-xs font-semibold text-[var(--text-muted)]">
          <HomeIcon /> Home
        </Link>
        <Link href="/products" className="flex flex-col items-center gap-1 px-3 text-xs font-semibold text-[var(--text-muted)]">
          <GridIcon /> Products
        </Link>
        <Link href="/contact" className="flex flex-col items-center gap-1 px-3 text-xs font-semibold text-[var(--text-muted)]">
          <PinIcon /> Contact
        </Link>
        <Link href={customer ? "/account" : "/login"} className="flex flex-col items-center gap-1 px-3 text-xs font-semibold text-[var(--text-muted)]">
          <UserIcon /> Account
        </Link>
        <Link href="/cart" className="relative flex flex-col items-center gap-1 px-3 text-xs font-semibold text-[var(--text-muted)]">
          <CartIcon /> Cart
          {totalItems > 0 && (
            <span className="absolute -right-1 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--primary)] text-[9px] font-bold text-white">
              {totalItems}
            </span>
          )}
        </Link>
      </nav>
    </>
  );
}

function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L20 8H6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="21" r="1.3" />
      <circle cx="17" cy="21" r="1.3" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" strokeLinejoin="round" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function PinIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
}
