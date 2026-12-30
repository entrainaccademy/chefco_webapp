import { formatOrderStatus } from "./order-status";
import type { Order } from "./types";

export function buildOrderMessage(order: Order) {
  const productsTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines = [
    `Hi ${order.customer.name}, thank you for your order *#${order.orderNumber}* from Chefco!`,
    "",
    "Items:",
    ...order.items.map((item) => `- ${item.quantity} x ${item.name} - ₹${(item.price * item.quantity).toFixed(2)}`),
    "",
    `Products total: ₹${productsTotal.toFixed(2)}`,
    `Status: ${formatOrderStatus(order.status)}`,
  ];

  if (order.customer.address) {
    lines.push("", `Delivery address: ${order.customer.address}`);
  }

  return lines.join("\n");
}

/** Builds a wa.me link. Strips everything but digits from the phone number. */
export function buildWhatsAppLink(order: Order) {
  const digits = order.customer.phone.replace(/\D/g, "");
  const message = encodeURIComponent(buildOrderMessage(order));
  return `https://wa.me/${digits}?text=${message}`;
}

export function buildWhatsAppChatLink(order: Order) {
  const digits = order.customer.phone.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}
