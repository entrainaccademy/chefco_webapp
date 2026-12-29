import type { OrderStatus } from "./types";

/**
 * The admin keeps its own richer status set (with a "confirmed" WhatsApp-confirmation
 * step between accepted and dispatched). Customers only ever see these 5 stages.
 */
const DISPLAY_LABELS: Record<OrderStatus, string> = {
  pending: "Placed",
  accepted: "Accepted",
  confirmed: "Accepted",
  preparing: "Accepted",
  dispatched: "Dispatched",
  out_for_delivery: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STYLES: Record<string, { text: string; background: string }> = {
  Placed: { text: "#8A4B00", background: "#FFF0D6" },
  Accepted: { text: "#1D4F91", background: "#E3EEFC" },
  Dispatched: { text: "#5B2A9D", background: "#EFE6FB" },
  Delivered: { text: "#17603A", background: "#E0F4E8" },
  Cancelled: { text: "#B42318", background: "#FDE7E4" },
};

export function formatOrderStatus(status: OrderStatus) {
  return DISPLAY_LABELS[status] ?? status;
}

export function orderStatusStyle(status: OrderStatus) {
  const label = formatOrderStatus(status);
  return STYLES[label] ?? { text: "#4A1533", background: "#FFEAF0" };
}
