"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { formatOrderStatus } from "@/lib/order-status";
import { ORDER_STATUSES, type Order } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export function OrderStatus({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function updateStatus(next: Order["status"]) {
    setError(null);
    setSaving(true);
    try {
      await apiFetch(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      setStatus(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update status");
    } finally {
      setSaving(false);
    }
  }

  function confirmAndNotify() {
    window.open(buildWhatsAppLink({ ...order, status: "confirmed" }), "_blank", "noopener,noreferrer");
    if (status !== "confirmed") updateStatus("confirmed");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <label htmlFor="status" className="text-sm font-medium text-gray-700">
          Status
        </label>
        <select
          id="status"
          value={status}
          disabled={saving}
          onChange={(e) => updateStatus(e.target.value as Order["status"])}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatOrderStatus(s)}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={confirmAndNotify}
        className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
      >
        Confirm & notify via WhatsApp
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
