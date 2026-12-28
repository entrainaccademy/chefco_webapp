"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { formatOrderStatus, ORDER_STATUS_STYLES } from "@/lib/order-status";
import type { Order } from "@/lib/types";
import { buildWhatsAppChatLink, buildWhatsAppLink } from "@/lib/whatsapp";

export function OrderStatus({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function updateStatus(next: Order["status"]) {
    if (next === "cancelled" && !window.confirm("Cancel this order?")) return;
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
      setError(err instanceof ApiError ? err.message : "Could not update order status");
    } finally {
      setSaving(false);
    }
  }

  const canCancel = status === "pending" || status === "accepted" || status === "confirmed" || status === "preparing";
  const canDispatch = status === "confirmed" || status === "preparing";

  return (
    <section className="admin-card p-6">
      <h2 className="text-lg font-bold text-[#183735]">Manage order</h2>
      <p className="mt-1 text-xs text-[#657d79]">Current status</p>
      <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${ORDER_STATUS_STYLES[status].badge}`}>
        {formatOrderStatus(status)}
      </span>

      <div className="mt-6 border-t border-[#d8e8e5] pt-5">
        {status === "pending" && (
          <div className="space-y-3">
            <p className="text-sm text-[#46615c]">Discuss the request with the customer on WhatsApp. Accept it once you agree on the details.</p>
            <a href={buildWhatsAppChatLink(order)} target="_blank" rel="noopener noreferrer" className="admin-btn-secondary w-full">Chat on WhatsApp</a>
            <button type="button" disabled={saving} onClick={() => updateStatus("accepted")} className="admin-btn-primary w-full">Accept order</button>
          </div>
        )}

        {status === "accepted" && (
          <div className="space-y-3">
            <p className="text-sm text-[#46615c]">Send the confirmation in WhatsApp, then mark the order confirmed.</p>
            <a href={buildWhatsAppLink({ ...order, status: "confirmed" })} target="_blank" rel="noopener noreferrer" className="admin-btn-secondary w-full">Open WhatsApp confirmation</a>
            <button type="button" disabled={saving} onClick={() => updateStatus("confirmed")} className="admin-btn-primary w-full">Mark confirmed</button>
          </div>
        )}

        {canDispatch && (
          <div className="space-y-3">
            <p className="text-sm text-[#46615c]">Mark this order dispatched when it leaves your store.</p>
            <button type="button" disabled={saving} onClick={() => updateStatus("dispatched")} className="admin-btn-primary w-full">Dispatch order</button>
          </div>
        )}

        {(status === "dispatched" || status === "out_for_delivery" || status === "delivered") && (
          <p className="text-sm text-[#46615c]">There are no more status actions for this order.</p>
        )}
        {status === "cancelled" && <p className="text-sm text-[#46615c]">This order has been cancelled.</p>}

        {canCancel && <button type="button" disabled={saving} onClick={() => updateStatus("cancelled")} className="mt-4 w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Cancel order</button>}
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </div>
    </section>
  );
}
