import { cookies } from "next/headers";
import Link from "next/link";
import { apiFetchServer } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductsTable } from "./products-table";

export const instant = false;

export default async function ProductsPage() {
  const cookieHeader = (await cookies()).toString();
  const { products } = await apiFetchServer<{ products: Product[] }>("/products", cookieHeader);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          New product
        </Link>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
