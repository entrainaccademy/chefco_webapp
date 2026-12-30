"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";
import { getProductImages } from "@/lib/product-images";

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  image?: string;
  packSize?: number;
  packUnit?: string;
  stock: number;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  totalItems: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  syncStock: (productId: string, stock: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "chefco_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      // ignore corrupt cart data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const addItem: CartContextValue["addItem"] = (product, quantity = 1) => {
      if (product.stock <= 0) return;
      setLines((prev) => {
        const existing = prev.find((line) => line.productId === product._id);
        if (existing) {
          return prev.map((line) =>
            line.productId === product._id
              ? { ...line, stock: product.stock, quantity: Math.min(line.quantity + quantity, product.stock) }
              : line,
          );
        }
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: getProductImages(product)[0],
            packSize: product.packSize,
            packUnit: product.packUnit,
            stock: product.stock,
            quantity: Math.min(quantity, product.stock),
          },
        ];
      });
    };

    const updateQuantity: CartContextValue["updateQuantity"] = (productId, quantity) => {
      setLines((prev) =>
        quantity <= 0
          ? prev.filter((line) => line.productId !== productId)
          : prev.map((line) => (line.productId === productId ? { ...line, quantity: Math.min(quantity, line.stock) } : line)),
      );
    };

    const syncStock: CartContextValue["syncStock"] = (productId, stock) => {
      setLines((prev) => prev.map((line) => line.productId === productId ? { ...line, stock } : line));
    };

    const removeItem: CartContextValue["removeItem"] = (productId) => {
      setLines((prev) => prev.filter((line) => line.productId !== productId));
    };

    const clear = () => setLines([]);

    const totalItems = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.price, 0);

    return { lines, totalItems, subtotal, addItem, updateQuantity, syncStock, removeItem, clear };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
