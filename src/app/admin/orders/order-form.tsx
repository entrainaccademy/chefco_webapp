"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import type { Product } from "@/lib/types";

interface OrderFormProps {
  products: Product[];
}

interface ItemRow {
  productId: string;
  quantity: number;
}

export function OrderForm({ products }: OrderFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemRow[]>([{ productId: products[0]?._id ?? "", quantity: 1 }]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateItem(index: number, patch: Partial<ItemRow>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addItem() {
    setItems((prev) => [...prev, { productId: products[0]?._id ?? "", quantity: 1 }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const productById = new Map(products.map((product) => [product._id, product]));
  const total = items.reduce((sum, item) => {
    const product = productById.get(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (items.some((item) => !item.productId)) {
      setError("Pick a product for every item row.");
      return;
    }

    setSaving(true);
    try {
      const { order } = await apiFetch<{ order: { _id: string } }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: { name, phone, address: address || undefined },
          items: items.map((item) => ({ product: item.productId, quantity: item.quantity })),
          notes: notes || undefined,
        }),
      });
      setName("");
      setPhone("");
      setAddress("");
      setNotes("");
      setItems([{ productId: products[0]?._id ?? "", quantity: 1 }]);
      router.push(`/admin/orders/${order._id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (products.length === 0) {
    return <p className="admin-empty">Add a product before creating an order.</p>;
  }

  return (
    <form onSubmit={handleSubmit} autoComplete="off" className="admin-form space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="admin-label">
            Customer name
          </label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="phone" className="admin-label">
            Phone (with country code)
          </label>
          <input
            id="phone"
            required
            placeholder="+91XXXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="admin-field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="address" className="admin-label">
          Delivery address (optional)
        </label>
        <input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="admin-field"
        />
      </div>

      <div>
        <span className="admin-label">Items</span>
        <div className="mt-2 space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex flex-wrap items-center gap-2">
              <select
                value={item.productId}
                onChange={(e) => updateItem(index, { productId: e.target.value })}
                className="admin-field flex-1"
              >
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} ({product.packSize ?? 1} {product.packUnit ?? "pcs"}) - ₹{product.price.toFixed(2)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                className="admin-field w-20"
              />
              <button
                type="button"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                className="text-sm text-red-600 hover:underline disabled:opacity-40"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addItem} className="mt-2 text-sm admin-link">
          + Add item
        </button>
      </div>

      <div>
        <label htmlFor="notes" className="admin-label">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="admin-field"
        />
      </div>

      <p className="rounded-xl bg-[#eef9f5] px-4 py-3 text-sm font-bold text-[#183735]">Total: ₹{total.toFixed(2)}</p>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="admin-btn-primary disabled:opacity-60"
        >
          {saving ? "Creating..." : "Create order"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/orders")}
          className="admin-btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
