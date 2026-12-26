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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Categories</h1>
        <Link
          href="/admin/categories/new"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          New category
        </Link>
      </div>
      <CategoriesTable categories={categories} />
    </div>
  );
}
