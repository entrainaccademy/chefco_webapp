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
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Orders</h1></div>
        <Link
          href="/admin/orders/new"
          className="admin-btn-primary"
        >
          New order
        </Link>
      </div>
      <OrdersTable orders={orders} />
    </div>
  );
}
