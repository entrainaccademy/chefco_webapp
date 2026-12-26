import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Category } from "@/lib/types";
import { ProductForm } from "../product-form";

export const instant = false;

export default async function NewProductPage() {
  const cookieHeader = (await cookies()).toString();
  const { categories } = await apiFetchServer<{ categories: Category[] }>("/categories", cookieHeader);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">New product</h1>
      <div className="mt-4">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
