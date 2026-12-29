import { Suspense } from "react";
import { LoadingState } from "@/components/state";
import { OrderDetailView } from "./order-detail-view";

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetailView id={id} />;
}

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Resolved params={params} />
    </Suspense>
  );
}
