import type { OrderStatus } from "./types";

export const ORDER_STATUS_STYLES: Record<OrderStatus, { badge: string; bar: string }> = {
  pending: { badge: "bg-yellow-100 text-yellow-700", bar: "bg-yellow-500" },
  confirmed: { badge: "bg-blue-100 text-blue-700", bar: "bg-blue-500" },
  preparing: { badge: "bg-purple-100 text-purple-700", bar: "bg-purple-500" },
  out_for_delivery: { badge: "bg-indigo-100 text-indigo-700", bar: "bg-indigo-500" },
  delivered: { badge: "bg-green-100 text-green-700", bar: "bg-green-500" },
  cancelled: { badge: "bg-red-100 text-red-700", bar: "bg-red-500" },
};

export function formatOrderStatus(status: OrderStatus) {
  return status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
