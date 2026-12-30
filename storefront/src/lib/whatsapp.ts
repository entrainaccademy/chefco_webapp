import { contact } from "./contact";
import { formatMoney } from "./money";
import type { Order } from "./types";

function buildOrderMessage(order: Order) {
  const productsTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines = [
    `New order *#${order.orderNumber}* placed on the Chefco website.`,
    "",
    `Customer: ${order.customer.name} (${order.customer.phone})`,
    "",
    "Items:",
    ...order.items.map((item) => `- ${item.quantity} x ${item.name} - ${formatMoney(item.price * item.quantity)}`),
    "",
    `Products total: ${formatMoney(productsTotal)}`,
  ];

  if (order.customer.address) {
    lines.push("", `Delivery address:\n${order.customer.address}`);
  }
  if (order.notes) {
    lines.push("", `Notes: ${order.notes}`);
  }

  return lines.join("\n");
}

/** A wa.me link, prefilled with the order summary, to Chefco's own WhatsApp number. */
export function buildStoreWhatsAppLink(order: Order) {
  const digits = contact.phoneHref.replace(/\D/g, "");
  const message = encodeURIComponent(buildOrderMessage(order));
  return `https://wa.me/${digits}?text=${message}`;
}
