import Link from "next/link";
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
    <div>
      <Link href="/admin/orders" className="admin-link text-sm">← Back to orders</Link>
      <div className="admin-page-header mt-3">
        <h1 className="admin-page-title">Order {order.orderNumber}</h1>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)]">
        <div className="space-y-6">
          <section className="admin-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d8e8e5] px-6 py-5">
              <h2 className="text-lg font-bold text-[#183735]">Order items</h2>
              <div className="rounded-xl border border-[#a9dcd3] bg-[#e6f6f2] px-4 py-2 text-right">
                <p className="text-xs font-bold uppercase tracking-wide text-[#0c7169]">Order placed</p>
                <p className="mt-0.5 text-sm font-bold text-[#183735]">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
              </div>
            </div>
            <div className="max-h-[420px] overflow-auto"><table className="w-full min-w-[420px] text-sm">
              <thead className="bg-[#f4faf8] text-left text-xs uppercase tracking-wide text-[#657d79]"><tr><th className="px-6 py-3">Item</th><th className="px-6 py-3">Qty</th><th className="px-6 py-3 text-right">Subtotal</th></tr></thead>
              <tbody className="divide-y divide-[#e4f0ed]">{order.items.map((item, index) => (
                <tr key={`${item.product}-${index}`}><td className="px-6 py-4 font-semibold text-[#183735]">{item.name}</td><td className="px-6 py-4 text-[#46615c]">{item.quantity}</td><td className="px-6 py-4 text-right text-[#46615c]">₹{(item.price * item.quantity).toFixed(2)}</td></tr>
              ))}</tbody>
            </table></div>
            <div className="flex items-center justify-between border-t border-[#d8e8e5] bg-[#f7fbfa] px-6 py-4 text-sm font-bold text-[#183735]"><span>Order total</span><span className="text-xl">₹{order.totalAmount.toFixed(2)}</span></div>
          </section>

          <section className="admin-card overflow-hidden">
            <div className="border-b border-[#d8e8e5] px-6 py-5">
              <h2 className="text-lg font-bold text-[#183735]">Customer details</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#dff3ee] text-lg font-bold text-[#0c7169]" aria-hidden="true">
                  {order.customer.name.trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#183735]">{order.customer.name}</p>
                  <p className="text-xs text-[#657d79]">Order contact</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f4faf8] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#657d79]">Phone</p>
                  <a href={`tel:${order.customer.phone}`} className="admin-link mt-1 inline-block break-all text-sm font-semibold">{order.customer.phone}</a>
                </div>
                <div className="rounded-xl bg-[#f4faf8] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#657d79]">Delivery address</p>
                  <p className="mt-1 break-words text-sm font-medium text-[#183735]">{order.customer.address || "Not provided"}</p>
                </div>
              </div>
            </div>
          </section>

          {order.notes && <section className="admin-card p-6"><h2 className="text-lg font-bold text-[#183735]">Order notes</h2><p className="mt-3 text-sm text-[#46615c]">{order.notes}</p></section>}
        </div>

        <OrderStatus order={order} />
      </div>
    </div>
  );
}
