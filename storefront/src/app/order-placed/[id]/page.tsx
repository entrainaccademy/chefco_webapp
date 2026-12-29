import { Suspense } from "react";
import { LoadingState } from "@/components/state";
import { OrderPlacedView } from "./order-placed-view";

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderPlacedView id={id} />;
}

export default function OrderPlacedPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Resolved params={params} />
    </Suspense>
  );
}
