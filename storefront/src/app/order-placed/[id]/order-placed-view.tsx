"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch, resolveAssetUrl } from "@/lib/api";
import { LoadingState, ErrorState } from "@/components/state";
import { formatMoney } from "@/lib/money";
import { getOrderItemImage } from "@/lib/product-images";
import { buildStoreWhatsAppLink } from "@/lib/whatsapp";
import type { Order } from "@/lib/types";

export function OrderPlacedView({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ order: Order }>(`/user/orders/${id}`)
      .then((data) => setOrder(data.order))
      .catch(() => setError("Could not load your order"));
  }, [id]);

  if (error) return <div className="mx-auto max-w-lg px-4 py-14"><ErrorState message={error} /></div>;
  if (!order) return <LoadingState />;

  const images = order.items.map((item) => getOrderItemImage(item)).filter((src): src is string => Boolean(src)).slice(0, 3);

  return (
    <div className="page-container order-placed-page">
      <div className="order-placed-heading">
        <span className="order-placed-check"><CheckIcon /></span>
        <div><span className="order-placed-eyebrow">Chefco order</span><h1>Order received.</h1><p>Order #{order.orderNumber}</p></div>
      </div>
      <div className={`order-placed-grid${images.length ? "" : " no-image"}`}>
        {images.length > 0 && <div className="order-placed-visual">
          <div className="order-placed-main-image"><Image src={resolveAssetUrl(images[0])} alt={order.items[0]?.name ?? "Ordered product"} fill sizes="(max-width: 700px) 90vw, 40vw" className="object-contain" /></div>
          {images.length > 1 && <div className="order-placed-thumbnails">{images.slice(1).map((src, index) => <span key={`${src}-${index}`}><Image src={resolveAssetUrl(src)} alt="" fill sizes="90px" className="object-contain" /></span>)}</div>}
        </div>}
        <section className="order-placed-summary">
        <h2>Order summary</h2>
        <div className="order-placed-items">
          {order.items.map((item) => {
            const image = getOrderItemImage(item);
            return (
              <div key={item.product} className="order-placed-item">
                <div className="order-placed-item-image">
                  {image ? <Image src={resolveAssetUrl(image)} alt="" fill sizes="58px" className="object-contain" /> : null}
                </div>
                <span className="order-placed-item-name">{item.name}<small>Quantity: {item.quantity}</small></span>
                <strong>{formatMoney(item.price * item.quantity)}</strong>
              </div>
            );
          })}
        </div>
        <div className="order-placed-total">
          <span>Total</span>
          <span>{formatMoney(order.totalAmount)}</span>
        </div>
        <div className="order-placed-actions">
          <Link href="/account/orders" className="order-placed-secondary">My orders</Link>
          <Link href="/products" className="order-placed-primary">Continue shopping</Link>
        </div>
        <a href={buildStoreWhatsAppLink(order)} target="_blank" rel="noopener noreferrer" className="order-placed-whatsapp">Notify us on WhatsApp ↗</a>
        </section>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12.5l2.5 2.5L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
