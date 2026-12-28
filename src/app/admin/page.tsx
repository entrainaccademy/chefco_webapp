import Link from "next/link";
import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import { formatOrderStatus, ORDER_STATUS_STYLES } from "@/lib/order-status";
import type { DashboardSummary, Order } from "@/lib/types";
import { StatTile } from "./stat-tile";

export const instant = false;

export default async function AdminDashboardPage() {
  const cookieHeader = (await cookies()).toString();
  const [summary, { orders }] = await Promise.all([
    apiFetchServer<DashboardSummary>("/dashboard/summary", cookieHeader),
    apiFetchServer<{ orders: Order[] }>("/orders", cookieHeader),
  ]);
  const recentOrders = orders.slice(0, 5);
  const pendingOrders = summary.ordersByStatus.pending ?? 0;
  const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div className="admin-page-header admin-dashboard-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
        </div>
        <Link href="/admin/products/new" className="admin-btn-primary">
          <span className="text-lg leading-none">+</span> Add product
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Order requests" value={String(summary.totalOrders)} detail={`${pendingOrders} awaiting confirmation`} icon="bag" tone="teal" href="/admin/orders" />
        <StatTile label="Order value" value={currency.format(summary.totalRevenue)} detail="Excludes cancelled orders" icon="trend" tone="mint" />
        <StatTile label="Products" value={String(summary.totalProducts)} detail={`${summary.totalCategories} categories`} icon="box" tone="sea" href="/admin/products" />
        <StatTile label="Customers" value={String(summary.totalCustomers)} detail="Unique customer numbers" icon="users" tone="slate" href="/admin/customers" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-[#d8e8e5] bg-white shadow-[0_8px_30px_rgba(22,58,37,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-[#e4f0ed] px-5 py-5 sm:px-6">
            <div><h2 className="text-lg font-bold text-[#183735]">Recent orders</h2><p className="mt-1 text-xs text-[#657d79]">Open an order to confirm it through WhatsApp.</p></div>
            <Link href="/admin/orders" className="shrink-0 text-sm font-semibold text-[#0f766e] hover:underline">View all →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="px-6 py-14 text-center"><p className="font-semibold text-[#46615c]">No orders yet</p><p className="mt-1 text-sm text-[#657d79]">New order requests will appear here.</p></div>
          ) : (
            <div className="overflow-x-auto"><table className="admin-table min-w-[600px]">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th /></tr></thead>
              <tbody className="divide-y divide-[#e4f0ed]">{recentOrders.map((order) => <tr key={order._id} className="hover:bg-[#fafffd]">
                <td className="px-6 py-4 font-semibold text-[#183735]">#{order.orderNumber}</td>
                <td className="px-6 py-4"><span className="block font-medium text-[#46615c]">{order.customer.name}</span><span className="text-xs text-[#879b97]">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></td>
                <td className="px-6 py-4 font-semibold text-[#46615c]">{currency.format(order.totalAmount)}</td>
                <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status].badge}`}>{formatOrderStatus(order.status)}</span></td>
                <td className="px-6 py-4 text-right"><Link href={`/admin/orders/${order._id}`} className="font-semibold text-[#0f766e] hover:underline">View →</Link></td>
              </tr>)}</tbody>
            </table></div>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl bg-[#0d625b] p-6 text-white shadow-[0_12px_30px_rgba(15,88,81,0.14)]">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#bde3d9]">Needs attention</p>
            <p className="mt-3 text-4xl font-bold">{pendingOrders}</p>
            <p className="mt-1 text-sm text-[#d4ebe4]">Orders awaiting confirmation</p>
            <Link href="/admin/orders" className="mt-5 inline-flex rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0d625b] hover:bg-[#e0f4ef]">Review orders →</Link>
          </section>
          <section className="rounded-2xl border border-[#d8e8e5] bg-white p-6 shadow-[0_8px_30px_rgba(22,58,37,0.04)]">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-[#183735]">Top products</h2><Link href="/admin/products" className="text-sm font-semibold text-[#0f766e] hover:underline">Products →</Link></div>
            {summary.topProducts.length === 0 ? <p className="mt-5 text-sm text-[#657d79]">Products will appear here after orders are placed.</p> : <ol className="mt-4 divide-y divide-[#e4f0ed]">{summary.topProducts.map((product, index) => <li key={product.name} className="flex items-center gap-3 py-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eef9f5] text-xs font-bold text-[#0f766e]">{index + 1}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#46615c]">{product.name}</span><span className="text-xs text-[#879b97]">{product.quantitySold} sold</span></li>)}</ol>}
          </section>
        </div>
      </div>
    </div>
  );
}
