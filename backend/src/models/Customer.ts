import { Schema, model, Types } from "mongoose";

export interface AddressDocument {
  _id: Types.ObjectId;
  fullName: string;
  phone: string;
  pincode: string;
  houseNo: string;
  street: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export interface CustomerDocument {
  _id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Types.DocumentArray<AddressDocument>;
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<AddressDocument>({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  houseNo: { type: String, required: true, trim: true },
  street: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  isDefault: { type: Boolean, default: false },
});

const customerSchema = new Schema<CustomerDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addresses: { type: [addressSchema], default: [] },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Customer = model<CustomerDocument>("Customer", customerSchema);

/** Formats an address as the multi-line text stored on an order for the admin to read. */
export function formatAddress(address: Pick<AddressDocument, "fullName" | "phone" | "houseNo" | "street" | "city" | "state" | "pincode">) {
  return [
    `${address.fullName}, ${address.phone}`,
    `${address.houseNo}, ${address.street}`,
    `${address.city}, ${address.state} - ${address.pincode}`,
  ].join("\n");
}
