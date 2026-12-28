import type { OrderStatus } from "./types";

export const ORDER_STATUS_STYLES: Record<OrderStatus, { badge: string; bar: string }> = {
  pending: { badge: "bg-amber-100 text-amber-800", bar: "bg-amber-500" },
  accepted: { badge: "bg-teal-100 text-teal-800", bar: "bg-teal-500" },
  confirmed: { badge: "bg-orange-100 text-orange-800", bar: "bg-orange-500" },
  dispatched: { badge: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
  preparing: { badge: "bg-stone-100 text-stone-700", bar: "bg-stone-500" },
  out_for_delivery: { badge: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
  delivered: { badge: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
  cancelled: { badge: "bg-rose-100 text-rose-800", bar: "bg-rose-500" },
};

export function formatOrderStatus(status: OrderStatus) {
  return status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
