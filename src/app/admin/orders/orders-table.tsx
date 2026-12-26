"use client";

import Link from "next/link";
import { formatOrderStatus, ORDER_STATUS_STYLES } from "@/lib/order-status";
import type { Order } from "@/lib/types";

export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return <p className="mt-4 text-sm text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="mt-4">
      <table className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
        <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Placed</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => (
            <tr key={order._id}>
              <td className="px-4 py-3 font-medium text-gray-900">{order.orderNumber}</td>
              <td className="px-4 py-3 text-gray-700">
                {order.customer.name}
                <div className="text-xs text-gray-400">{order.customer.phone}</div>
              </td>
              <td className="px-4 py-3 text-gray-700">₹{order.totalAmount.toFixed(2)}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[order.status].badge}`}
                >
                  {formatOrderStatus(order.status)}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleString()}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/orders/${order._id}`} className="text-gray-700 hover:underline">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
