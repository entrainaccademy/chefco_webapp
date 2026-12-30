"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { useCart } from "@/components/cart-context";
import { AddressForm } from "@/components/address-form";
import { LoadingState, EmptyState, ErrorState } from "@/components/state";
import { apiFetch, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { buildStoreWhatsAppLink } from "@/lib/whatsapp";
import type { Address, Order, Product, StoreSettings } from "@/lib/types";

export default function CheckoutPage() {
  const { customer, loading: authLoading } = useAuth();
  const { lines, subtotal, clear, syncStock } = useCart();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!authLoading && !customer) {
      router.push("/login?returnTo=/checkout");
    }
  }, [authLoading, customer, router]);

  useEffect(() => {
    if (!customer) return;
    apiFetch<{ addresses: Address[] }>("/user/addresses").then((data) => {
      setAddresses(data.addresses);
      const def = data.addresses.find((a) => a.isDefault) ?? data.addresses[0];
      if (def) setSelected(def._id);
      if (data.addresses.length === 0) setShowNewAddress(true);
    });
    apiFetch<{ settings: StoreSettings }>("/user/settings").then((data) => setSettings(data.settings));
  }, [customer]);

  async function addAddress(values: Omit<Address, "_id" | "isDefault">) {
    const data = await apiFetch<{ addresses: Address[] }>("/user/addresses", {
      method: "POST",
      body: JSON.stringify(values),
    });
    setAddresses(data.addresses);
    const added = data.addresses[data.addresses.length - 1];
    if (added) setSelected(added._id);
    setShowNewAddress(false);
  }

  async function placeOrder() {
    setError(null);
    if (!selected) return setError("Choose a delivery address");
    setPlacing(true);
    try {
      const availability = await Promise.all(lines.map(async (line) => {
        try {
          const data = await apiFetch<{ product: Product }>(`/user/products/${line.productId}`);
          return { line, stock: data.product.stock };
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) return { line, stock: 0 };
          throw error;
        }
      }));
      for (const { line, stock } of availability) {
        if (stock !== line.stock) syncStock(line.productId, stock);
      }
      const unavailable = availability.find(({ line, stock }) => line.quantity > stock);
      if (unavailable) {
        throw new Error(`${unavailable.line.name}: only ${unavailable.stock} in stock. Update your cart before ordering.`);
      }
      const data = await apiFetch<{ order: Order }>("/user/orders", {
        method: "POST",
        body: JSON.stringify({
          addressId: selected,
          notes: notes || undefined,
          items: lines.map((line) => ({ product: line.productId, quantity: line.quantity })),
        }),
      });
      clear();
      window.open(buildStoreWhatsAppLink(data.order), "_blank", "noopener,noreferrer");
      router.push(`/order-placed/${data.order._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order");
    } finally {
      setPlacing(false);
    }
  }

  if (authLoading || !customer) return <LoadingState />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <EmptyState title="Your cart is empty" description="Add products before checking out." />
        <div className="mt-6 text-center">
          <Link href="/products" className="btn btn-primary">Shop products</Link>
        </div>
      </div>
    );
  }

  const deliveryCharge = settings?.deliveryCharge ?? 0;
  const total = subtotal + deliveryCharge;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">Checkout</h1>

      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-main)]">Delivery address</h2>
          {!showNewAddress && (
            <button type="button" onClick={() => setShowNewAddress(true)} className="link text-sm">
              + Add new
            </button>
          )}
        </div>

        {addresses === null ? (
          <LoadingState label="Loading addresses…" />
        ) : showNewAddress ? (
          <div className="mt-4">
            <AddressForm onSubmit={addAddress} onCancel={addresses.length > 0 ? () => setShowNewAddress(false) : undefined} />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {addresses.map((address) => (
              <label
                key={address._id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm ${selected === address._id ? "border-[var(--primary)] bg-[var(--soft-pink)]" : "border-[var(--border)]"}`}
              >
                <input type="radio" name="address" checked={selected === address._id} onChange={() => setSelected(address._id)} className="mt-1" />
                <span>
                  <span className="block font-semibold text-[var(--text-main)]">{address.fullName} · {address.phone}</span>
                  <span className="block text-[var(--text-muted)]">
                    {address.houseNo}, {address.street}, {address.city}, {address.state} - {address.pincode}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Order summary</h2>
        <div className="mt-4 space-y-2 text-sm">
          {lines.map((line) => (
            <div key={line.productId} className="flex justify-between text-[var(--text-muted)]">
              <span>{line.name} × {line.quantity}</span>
              <span className="font-semibold text-[var(--text-main)]">{formatMoney(line.price * line.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1 border-t border-[var(--border)] pt-4 text-sm">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Delivery charge</span>
            <span>{formatMoney(deliveryCharge)}</span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-[var(--text-main)]">
            <span>Total</span>
            <span>{formatMoney(total)}</span>
          </div>
        </div>

        <label className="mt-4 block">
          <span className="label">Order notes (optional)</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="field" />
        </label>

        {error && <ErrorState message={error} />}

        <button type="button" onClick={placeOrder} disabled={placing} className="btn btn-primary mt-5 w-full">
          {placing ? "Placing order…" : "Place Order"}
        </button>
      </section>
    </div>
  );
}
