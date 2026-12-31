"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError, resolveAssetUrl } from "@/lib/api";
import type { Product } from "@/lib/types";
import { TablePagination, useTablePagination } from "../table-pagination";
import { FilterToggle } from "../filter-toggle";

export function ProductsTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const categories = Array.from(
    new Map(products.map((product) => {
      const category = product.category;
      return typeof category === "string" ? [category, category] : [category._id, category.name];
    })).entries(),
  ).sort((a, b) => a[1].localeCompare(b[1]));
  const search = query.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const categoryId = typeof product.category === "string" ? product.category : product.category._id;
    const categoryName = typeof product.category === "string" ? product.category : product.category.name;
    return (
      (!search || `${product.name} ${product.sku ?? ""} ${categoryName}`.toLowerCase().includes(search)) &&
      (categoryFilter === "all" || categoryId === categoryFilter) &&
      (statusFilter === "all" || product.isActive === (statusFilter === "active")) &&
      (stockFilter === "all" || (stockFilter === "in" ? product.stock > 0 : product.stock === 0))
    );
  });
  const pagination = useTablePagination(filteredProducts, `${search}|${categoryFilter}|${statusFilter}|${stockFilter}`);

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    setError(null);
    setDeletingId(id);
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete product");
    } finally {
      setDeletingId(null);
    }
  }

  if (products.length === 0) {
    return <p className="admin-empty">No products yet. Add your first product to start building the catalog.</p>;
  }

  return (
    <div>
      <div className="admin-list-toolbar">
        <FilterToggle id="product-filter-toggle" />
        <div className="admin-toolbar-top">
          <div className="admin-search"><label htmlFor="product-search" className="admin-label">Search products</label><input id="product-search" className="admin-field" type="search" placeholder="Name, SKU, or category" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        </div>
        <div className="admin-filter-extra">
          <div className="admin-filter"><label htmlFor="product-category-filter" className="admin-label">Category</label><select id="product-category-filter" className="admin-field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
          <div className="admin-filter"><label htmlFor="product-status-filter" className="admin-label">Status</label><select id="product-status-filter" className="admin-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
          <div className="admin-filter"><label htmlFor="product-stock-filter" className="admin-label">Stock</label><select id="product-stock-filter" className="admin-field" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}><option value="all">All stock</option><option value="in">In stock</option><option value="out">Out of stock</option></select></div>
        </div>
      </div>
      <p className="admin-list-count">Showing {filteredProducts.length} of {products.length} products</p>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {filteredProducts.length === 0 ? <p className="admin-empty">No products match your search or filters.</p> : <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Stock</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {pagination.visibleItems.map((product) => (
            <tr key={product._id}>
              <td><div className="flex items-center gap-3">
                {product.images[0] ? (
                  <div className="relative h-10 w-10 overflow-hidden rounded-md border border-gray-200">
                    <Image
                      src={resolveAssetUrl(product.images[0])}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-center text-[9px] leading-tight text-gray-500">No image</div>
                )}
                <div className="min-w-0">
                  <div>{product.name}</div>
                  <div className="mt-0.5 text-xs font-medium text-[#657d79]">{product.packSize ?? 1} {product.packUnit ?? "pcs"} per pack</div>
                  <div className="mt-0.5 font-mono text-[11px] font-normal text-gray-500" title="Product SKU">
                    {product.sku}
                  </div>
                </div>
              </div></td>
              <td className="px-4 py-3 text-gray-500">
                {typeof product.category === "string" ? product.category : product.category.name}
              </td>
              <td className="px-4 py-3 text-gray-700">₹{product.price.toFixed(2)}</td>
              <td className="px-4 py-3 text-gray-700">{product.stock}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/products/${product._id}/edit`} className="admin-link">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(product._id)}
                  disabled={deletingId === product._id}
                  className="ml-4 text-red-600 hover:underline disabled:opacity-60"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>}
      <TablePagination page={pagination.page} totalPages={pagination.totalPages} firstItem={pagination.firstItem} lastItem={pagination.lastItem} totalItems={filteredProducts.length} onPageChange={pagination.setPage} />
    </div>
  );
}
