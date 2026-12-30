import { Schema, model, Types } from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "confirmed",
  "dispatched",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  product: Types.ObjectId;
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface OrderDocument {
  _id: string;
  orderNumber: string;
  customerId?: Types.ObjectId;
  customer: {
    name: string;
    phone: string;
    address?: string;
  };
  items: OrderItem[];
  totalAmount: number;
  stockReserved: boolean;
  status: OrderStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema<OrderDocument>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, trim: true },
    },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    stockReserved: { type: Boolean, default: false },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
);

export const Order = model<OrderDocument>("Order", orderSchema);
