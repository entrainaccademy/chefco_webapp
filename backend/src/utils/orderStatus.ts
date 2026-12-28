import type { OrderStatus } from "../models/Order.js";

const nextStatuses: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["confirmed", "cancelled"],
  confirmed: ["dispatched", "cancelled"],
  dispatched: [],
  cancelled: [],
  // Older orders may still have these statuses.
  preparing: ["dispatched", "cancelled"],
  out_for_delivery: [],
  delivered: [],
};

export function canUpdateOrderStatus(current: OrderStatus, next: OrderStatus) {
  return nextStatuses[current].includes(next);
}
