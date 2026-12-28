import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Category, Product } from "@/lib/types";
import { ProductForm } from "../../product-form";

export const instant = false;

export default async function EditProductPage(props: PageProps<"/admin/products/[id]/edit">) {
  const { id } = await props.params;
  const cookieHeader = (await cookies()).toString();
  const [{ product }, { categories }] = await Promise.all([
    apiFetchServer<{ product: Product }>(`/products/${id}`, cookieHeader),
    apiFetchServer<{ categories: Category[] }>("/categories", cookieHeader),
  ]);

  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">Edit product</h1></div></div>
      <div className="mt-6">
        <ProductForm categories={categories} product={product} />
      </div>
    </div>
  );
}
