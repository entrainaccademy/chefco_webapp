import { Order } from "../models/Order.js";

/** Generates a short, human-friendly, unique order number like ORD-7K3QJ2. */
export async function generateOrderNumber() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = `ORD-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.random()
      .toString(36)
      .slice(2, 4)
      .toUpperCase()}`;
    if (!(await Order.exists({ orderNumber: candidate }))) {
      return candidate;
    }
  }
  throw new Error("Could not generate a unique order number");
}
