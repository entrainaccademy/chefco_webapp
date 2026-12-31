"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError, resolveAssetUrl } from "@/lib/api";
import type { Category } from "@/lib/types";
import { TablePagination, useTablePagination } from "../table-pagination";
import { FilterToggle } from "../filter-toggle";

export function CategoriesTable({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const search = query.trim().toLowerCase();
  const filteredCategories = categories.filter((category) =>
    (!search || `${category.name} ${category.slug}`.toLowerCase().includes(search)) &&
    (statusFilter === "all" || category.isActive === (statusFilter === "active")),
  );
  const pagination = useTablePagination(filteredCategories, `${search}|${statusFilter}`);

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    setError(null);
    setDeletingId(id);
    try {
      await apiFetch(`/categories/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete category");
    } finally {
      setDeletingId(null);
    }
  }

  if (categories.length === 0) {
    return <p className="admin-empty">No categories yet. Create a category to organize your products.</p>;
  }

  return (
    <div>
      <div className="admin-list-toolbar admin-category-toolbar">
        <FilterToggle id="category-filter-toggle" />
        <div className="admin-toolbar-top">
          <div className="admin-search"><label htmlFor="category-search" className="admin-label">Search categories</label><input id="category-search" className="admin-field" type="search" placeholder="Name or slug" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        </div>
        <div className="admin-filter-extra">
          <div className="admin-filter"><label htmlFor="category-status-filter" className="admin-label">Status</label><select id="category-status-filter" className="admin-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <p className="admin-list-count">Showing {filteredCategories.length} of {categories.length} categories</p>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {filteredCategories.length === 0 ? <p className="admin-empty">No categories match your search or filters.</p> : <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Slug</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {pagination.visibleItems.map((category) => (
            <tr key={category._id}>
              <td className="px-4 py-3 font-medium text-gray-900"><div className="flex items-center gap-3">{category.image ? <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-200"><Image src={resolveAssetUrl(category.image)} alt="" fill sizes="48px" className="object-cover" unoptimized /></span> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-[9px] text-gray-500">No image</span>}<span>{category.name}</span></div></td>
              <td className="px-4 py-3 text-gray-500">{category.slug}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    category.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {category.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/categories/${category._id}/edit`} className="admin-link">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(category._id)}
                  disabled={deletingId === category._id}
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
      <TablePagination page={pagination.page} totalPages={pagination.totalPages} firstItem={pagination.firstItem} lastItem={pagination.lastItem} totalItems={filteredCategories.length} onPageChange={pagination.setPage} />
    </div>
  );
}
