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
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Products</h1></div>
        <Link
          href="/admin/products/new"
          className="admin-btn-primary"
        >
          New product
        </Link>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
