import { Schema, model } from "mongoose";

export interface SettingsDocument {
  _id: string;
  storeName: string;
  phone?: string;
  address?: string;
  deliveryCharge: number;
  supportEmail?: string;
  whatsappNumber?: string;
  aboutUs?: string;
  termsAndConditions?: string;
  privacyPolicy?: string;
  shippingPolicy?: string;
  returnCancellationPolicy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<SettingsDocument>(
  {
    storeName: { type: String, required: true, default: "Chefco" },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    deliveryCharge: { type: Number, required: true, min: 0, default: 0 },
    supportEmail: { type: String, trim: true, lowercase: true },
    whatsappNumber: { type: String, trim: true },
    aboutUs: { type: String, trim: true },
    termsAndConditions: { type: String, trim: true },
    privacyPolicy: { type: String, trim: true },
    shippingPolicy: { type: String, trim: true },
    returnCancellationPolicy: { type: String, trim: true },
  },
  { timestamps: true },
);

export const Settings = model<SettingsDocument>("Settings", settingsSchema);
