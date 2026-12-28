import { cookies } from "next/headers";
import Link from "next/link";
import { apiFetchServer } from "@/lib/api";
import type { Category } from "@/lib/types";
import { CategoriesTable } from "./categories-table";

export const instant = false;

export default async function CategoriesPage() {
  const cookieHeader = (await cookies()).toString();
  const { categories } = await apiFetchServer<{ categories: Category[] }>("/categories", cookieHeader);

  return (
    <div>
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Categories</h1></div>
        <Link
          href="/admin/categories/new"
          className="admin-btn-primary"
        >
          New category
        </Link>
      </div>
      <CategoriesTable categories={categories} />
    </div>
  );
}
