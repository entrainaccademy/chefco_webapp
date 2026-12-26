import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Order } from "@/lib/types";
import { OrderStatus } from "./order-status";

export const instant = false;

export default async function OrderDetailPage(props: PageProps<"/admin/orders/[id]">) {
  const { id } = await props.params;
  const cookieHeader = (await cookies()).toString();
  const { order } = await apiFetchServer<{ order: Order }>(`/orders/${id}`, cookieHeader);

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Order {order.orderNumber}</h1>
        <span className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</span>
      </div>

      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-gray-900">Customer</h2>
        <p className="mt-1 text-sm text-gray-700">{order.customer.name}</p>
        <p className="text-sm text-gray-500">{order.customer.phone}</p>
        {order.customer.address && <p className="text-sm text-gray-500">{order.customer.address}</p>}
      </div>

      <div className="mt-4 rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-gray-900">Items</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="py-1">Item</th>
              <th className="py-1">Qty</th>
              <th className="py-1 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {order.items.map((item, index) => (
              <tr key={index}>
                <td className="py-2 text-gray-900">{item.name}</td>
                <td className="py-2 text-gray-500">{item.quantity}</td>
                <td className="py-2 text-right text-gray-700">₹{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex justify-end border-t border-gray-100 pt-3 text-sm font-semibold text-gray-900">
          Total: ₹{order.totalAmount.toFixed(2)}
        </div>
      </div>

      {order.notes && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Notes</h2>
          <p className="mt-1 text-sm text-gray-700">{order.notes}</p>
        </div>
      )}

      <div className="mt-4 rounded-lg border border-gray-200 bg-white p-5">
        <OrderStatus order={order} />
      </div>
    </div>
  );
}
