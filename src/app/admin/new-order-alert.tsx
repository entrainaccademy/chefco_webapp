"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import type { Order } from "@/lib/types";

interface Alert {
  id: string;
  order: Order;
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.14);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.32);
    });
  } catch {
    // Audio isn't available (e.g. autoplay restrictions); the visual toast still shows.
  }
}

export function NewOrderAlert() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const sourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const source = new EventSource(`${API_URL}/orders/stream`, { withCredentials: true });
    sourceRef.current = source;

    source.addEventListener("new-order", (event) => {
      const order = JSON.parse((event as MessageEvent).data) as Order;
      const id = `${order._id}-${Date.now()}`;
      setAlerts((prev) => [...prev, { id, order }]);
      playChime();
      router.refresh();
      window.setTimeout(() => setAlerts((prev) => prev.filter((a) => a.id !== id)), 10000);
    });

    return () => source.close();
  }, [router]);

  if (alerts.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:right-6 sm:top-6">
      {alerts.map(({ id, order }) => (
        <button
          key={id}
          type="button"
          onClick={() => {
            setAlerts((prev) => prev.filter((a) => a.id !== id));
            router.push(`/admin/orders/${order._id}`);
          }}
          className="flex items-start gap-3 rounded-2xl border border-[#d8e8e5] bg-white p-4 text-left shadow-lg ring-1 ring-black/5 transition hover:bg-[#f4faf8]"
        >
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0f766e] text-white">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h16l-1 13H5L4 8Z" />
              <path d="M9 9V6a3 3 0 0 1 6 0v3" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-[#183735]">New order #{order.orderNumber}</span>
            <span className="mt-0.5 block truncate text-xs text-[#657d79]">{order.customer.name} · {order.customer.phone}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
