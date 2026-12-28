"use client";

import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Settings } from "@/lib/types";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [storeName, setStoreName] = useState(settings.storeName);
  const [phone, setPhone] = useState(settings.phone ?? "");
  const [address, setAddress] = useState(settings.address ?? "");
  const [deliveryCharge, setDeliveryCharge] = useState(String(settings.deliveryCharge));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      await apiFetch("/settings", {
        method: "PUT",
        body: JSON.stringify({
          storeName,
          phone: phone || undefined,
          address: address || undefined,
          deliveryCharge: Number(deliveryCharge),
        }),
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="admin-form space-y-5">
      <div>
        <label htmlFor="storeName" className="admin-label">
          Store name
        </label>
        <input
          id="storeName"
          required
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          className="admin-field"
        />
      </div>

      <div>
        <label htmlFor="phone" className="admin-label">
          Store phone (optional)
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="admin-field"
        />
      </div>

      <div>
        <label htmlFor="address" className="admin-label">
          Store address (optional)
        </label>
        <input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="admin-field"
        />
      </div>

      <div>
        <label htmlFor="deliveryCharge" className="admin-label">
          Delivery charge
        </label>
        <input
          id="deliveryCharge"
          type="number"
          min={0}
          step="0.01"
          required
          value={deliveryCharge}
          onChange={(e) => setDeliveryCharge(e.target.value)}
          className="admin-field"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-green-600">Saved.</p>}

      <button
        type="submit"
        disabled={saving}
        className="admin-btn-primary disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}
