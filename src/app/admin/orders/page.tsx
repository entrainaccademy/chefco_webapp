import { cookies } from "next/headers";
import Link from "next/link";
import { apiFetchServer } from "@/lib/api";
import type { Order } from "@/lib/types";
import { OrdersTable } from "./orders-table";

export const instant = false;

export default async function OrdersPage() {
  const cookieHeader = (await cookies()).toString();
  const { orders } = await apiFetchServer<{ orders: Order[] }>("/orders", cookieHeader);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Orders</h1>
        <Link
          href="/admin/orders/new"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          New order
        </Link>
      </div>
      <OrdersTable orders={orders} />
    </div>
  );
}
