import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Product } from "@/lib/types";
import { OrderForm } from "../order-form";

export const instant = false;

export default async function NewOrderPage() {
  const cookieHeader = (await cookies()).toString();
  const { products } = await apiFetchServer<{ products: Product[] }>("/products", cookieHeader);
  const activeProducts = products.filter((product) => product.isActive);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">New order</h1>
      <div className="mt-4">
        <OrderForm products={activeProducts} />
      </div>
    </div>
  );
}
