"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import { EmptyState, ErrorState, LoadingState } from "@/components/state";
import type { Category, Product } from "@/lib/types";
import { uniqueCategories } from "@/lib/unique-categories";

type SortKey = "newest" | "price-asc" | "price-desc" | "name-asc";

function ProductsList() {
  const params = useSearchParams();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const sort = (params.get("sort") as SortKey | null) ?? "newest";

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/user/categories").then((data) => setCategories(uniqueCategories(data.categories))).catch(() => {});
  }, []);

  useEffect(() => {
    setProducts(null);
    setError(null);
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);

    apiFetch<{ products: Product[] }>(`/user/products?${query.toString()}`)
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load products"));
  }, [search, category]);

  const sorted = useMemo(() => {
    if (!products) return [];
    const list = [...products];
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "price-desc":
        return list.sort((a, b) => b.price - a.price);
      case "name-asc":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [products, sort]);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/products?${next.toString()}`);
  }

  const activeCategoryName = categories.find((c) => c.slug === category)?.name;

  return (
    <div className="page-container py-8">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">Products</h1>

      <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr]">
        <aside className="card h-fit p-5">
          <label className="block">
            <span className="label">Search</span>
            <input
              defaultValue={search}
              onKeyDown={(e) => e.key === "Enter" && setParam("search", (e.target as HTMLInputElement).value)}
              onBlur={(e) => setParam("search", e.target.value)}
              type="search"
              placeholder="Search products"
              aria-label="Search products"
              className="field"
            />
          </label>

          <div className="mt-6">
            <span className="label">Category</span>
            <nav className="mt-1 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setParam("category", "")}
                className={`rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${!category ? "bg-[var(--soft-pink)] text-[var(--primary)]" : "text-[var(--text-main)] hover:bg-[var(--section)]"}`}
              >
                All categories
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => setParam("category", c.slug)}
                  className={`rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${category === c.slug ? "bg-[var(--soft-pink)] text-[var(--primary)]" : "text-[var(--text-main)] hover:bg-[var(--section)]"}`}
                >
                  {c.name}
                </button>
              ))}
            </nav>
          </div>

          <label className="mt-6 block">
            <span className="label">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setParam("sort", e.target.value)}
              aria-label="Sort products"
              className="field"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </label>
        </aside>

        <div>
          {activeCategoryName && (
            <p className="mb-4 text-sm font-semibold text-[var(--text-muted)]">
              Showing <span className="text-[var(--text-main)]">{activeCategoryName}</span>
            </p>
          )}
          {error && <ErrorState message={error} />}
          {!error && products === null && <LoadingState label="Loading products…" />}
          {!error && products !== null && sorted.length === 0 && (
            <EmptyState title="No products found" description="Try a different search or category." />
          )}
          {!error && sorted.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {sorted.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ProductsList />
    </Suspense>
  );
}
