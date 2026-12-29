import { EventEmitter } from "node:events";
import type { OrderDocument } from "../models/Order.js";

const emitter = new EventEmitter();
const NEW_ORDER_EVENT = "new-order";

export function emitNewOrder(order: OrderDocument) {
  emitter.emit(NEW_ORDER_EVENT, order);
}

export function onNewOrder(listener: (order: OrderDocument) => void) {
  emitter.on(NEW_ORDER_EVENT, listener);
  return () => emitter.off(NEW_ORDER_EVENT, listener);
}
