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
      <div className="admin-page-header"><div><h1 className="admin-page-title">New product</h1></div></div>
      <div className="mt-6">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
