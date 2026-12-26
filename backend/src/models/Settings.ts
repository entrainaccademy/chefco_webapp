import { Schema, model } from "mongoose";

export interface SettingsDocument {
  _id: string;
  storeName: string;
  phone?: string;
  address?: string;
  deliveryCharge: number;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<SettingsDocument>(
  {
    storeName: { type: String, required: true, default: "Chefco" },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    deliveryCharge: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true },
);

export const Settings = model<SettingsDocument>("Settings", settingsSchema);
