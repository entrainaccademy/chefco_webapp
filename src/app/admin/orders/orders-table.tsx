"use client";

import { useState } from "react";
import Link from "next/link";
import { formatOrderStatus, ORDER_STATUS_STYLES } from "@/lib/order-status";
import type { Order } from "@/lib/types";
import { TablePagination, useTablePagination } from "../table-pagination";
import { FilterToggle } from "../filter-toggle";

const ORDER_FILTER_STATUSES = ["pending", "accepted", "confirmed", "dispatched", "cancelled"] as const;

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [periodStart, setPeriodStart] = useState<number | null>(null);
  const search = query.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const placedAt = new Date(order.createdAt).getTime();
    const inPeriod = periodStart === null || placedAt >= periodStart;
    return (
      (!search || `${order.orderNumber} ${order.customer.name} ${order.customer.phone} ${order.items.map((item) => item.name).join(" ")}`.toLowerCase().includes(search)) &&
      (statusFilter === "all" || order.status === statusFilter) && inPeriod
    );
  });
  const pagination = useTablePagination(filteredOrders, `${search}|${statusFilter}|${periodFilter}`);

  if (orders.length === 0) {
    return <p className="admin-empty">No orders yet. New requests will appear here.</p>;
  }

  return (
    <div>
      <div className="admin-list-toolbar">
        <FilterToggle id="order-filter-toggle" />
        <div className="admin-toolbar-top">
          <div className="admin-search"><label htmlFor="order-search" className="admin-label">Search orders</label><input id="order-search" className="admin-field" type="search" placeholder="Order #, customer, phone, or item" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        </div>
        <div className="admin-filter-extra">
          <div className="admin-filter"><label htmlFor="order-status-filter" className="admin-label">Status</label><select id="order-status-filter" className="admin-field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{ORDER_FILTER_STATUSES.map((status) => <option key={status} value={status}>{formatOrderStatus(status)}</option>)}</select></div>
          <div className="admin-filter"><label htmlFor="order-period-filter" className="admin-label">Placed</label><select id="order-period-filter" className="admin-field" value={periodFilter} onChange={(e) => { const value = e.target.value; setPeriodFilter(value); setPeriodStart(value === "all" ? null : value === "today" ? new Date().setHours(0, 0, 0, 0) : Date.now() - Number(value) * 86_400_000); }}><option value="all">Any time</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>
        </div>
      </div>
      <p className="admin-list-count">Showing {filteredOrders.length} of {orders.length} orders</p>
      {filteredOrders.length === 0 ? <p className="admin-empty">No orders match your search or filters.</p> : <div className="admin-table-wrap admin-orders-scroll">
      <table className="admin-table admin-orders-table">
        <thead>
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Products</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Placed</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {pagination.visibleItems.map((order) => (
            <tr key={order._id}>
              <td className="px-4 py-3 font-medium text-gray-900">{order.orderNumber}</td>
              <td className="px-4 py-3 text-gray-700">
                {order.customer.name}
                <div className="text-xs text-gray-400">{order.customer.phone}</div>
              </td>
              <td className="px-4 py-3 text-gray-700">
                <div className="admin-order-products">{order.items.map((item, index) => <span key={`${item.product}-${index}`}>{item.name} <small>×{item.quantity}</small></span>)}</div>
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
                <Link href={`/admin/orders/${order._id}`} className="admin-link">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>}
      <TablePagination page={pagination.page} totalPages={pagination.totalPages} firstItem={pagination.firstItem} lastItem={pagination.lastItem} totalItems={filteredOrders.length} onPageChange={pagination.setPage} />
    </div>
  );
}
