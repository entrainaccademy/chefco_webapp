"use client";

import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./auth-context";
import { useCart } from "./cart-context";
import type { Product } from "@/lib/types";

const PENDING_KEY = "chefco_pending_add";

/** Visitors must log in before anything is added to the cart; the product is added once they return. */
export function useAddToCart() {
  const { customer } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  return (product: Product, quantity = 1) => {
    if (!customer) {
      window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ productId: product._id, quantity, returnTo: pathname }));
      router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }
    addItem(product, quantity);
  };
}

export function consumePendingAdd(): { productId: string; quantity: number; returnTo: string } | null {
  const raw = window.sessionStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  window.sessionStorage.removeItem(PENDING_KEY);
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
