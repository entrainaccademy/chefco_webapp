import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import { formatOrderStatus, ORDER_STATUS_STYLES } from "@/lib/order-status";
import type { DashboardSummary } from "@/lib/types";
import { StatTile } from "./stat-tile";

export const instant = false;

export default async function AdminDashboardPage() {
  const cookieHeader = (await cookies()).toString();
  const summary = await apiFetchServer<DashboardSummary>("/dashboard/summary", cookieHeader);

  const statusEntries = Object.entries(summary.ordersByStatus) as [
    keyof typeof summary.ordersByStatus,
    number,
  ][];
  const maxStatusCount = Math.max(1, ...statusEntries.map(([, count]) => count));

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatTile label="Orders" value={String(summary.totalOrders)} />
        <StatTile label="Revenue" value={`₹${summary.totalRevenue.toFixed(2)}`} />
        <StatTile label="Products" value={String(summary.totalProducts)} />
        <StatTile label="Categories" value={String(summary.totalCategories)} />
        <StatTile label="Customers" value={String(summary.totalCustomers)} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Orders by status</h2>
          {statusEntries.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No orders yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {statusEntries.map(([status, count]) => (
                <div key={status}>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{formatOrderStatus(status)}</span>
                    <span>{count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-gray-100">
                    <div
                      className={`h-2 rounded-full ${ORDER_STATUS_STYLES[status].bar}`}
                      style={{ width: `${(count / maxStatusCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Top products</h2>
          {summary.topProducts.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No sales yet.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-1">Product</th>
                  <th className="py-1">Sold</th>
                  <th className="py-1 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {summary.topProducts.map((product) => (
                  <tr key={product.name}>
                    <td className="py-2 text-gray-900">{product.name}</td>
                    <td className="py-2 text-gray-500">{product.quantitySold}</td>
                    <td className="py-2 text-right text-gray-700">₹{product.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
