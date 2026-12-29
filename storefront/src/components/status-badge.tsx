import { formatOrderStatus, orderStatusStyle } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const style = orderStatusStyle(status);
  return (
    <span
      className="inline-flex rounded-full px-3 py-1 text-xs font-bold"
      style={{ color: style.text, background: style.background }}
    >
      {formatOrderStatus(status)}
    </span>
  );
}
