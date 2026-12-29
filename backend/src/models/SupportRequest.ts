import { Schema, model, Types } from "mongoose";

export const SUPPORT_REQUEST_STATUSES = ["open", "resolved"] as const;
export type SupportRequestStatus = (typeof SUPPORT_REQUEST_STATUSES)[number];

export interface SupportRequestDocument {
  _id: string;
  customerId?: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: SupportRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}

const supportRequestSchema = new Schema<SupportRequestDocument>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: SUPPORT_REQUEST_STATUSES, default: "open" },
  },
  { timestamps: true },
);

export const SupportRequest = model<SupportRequestDocument>("SupportRequest", supportRequestSchema);
