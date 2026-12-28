import { Schema, model, Types } from "mongoose";

export interface ProductDocument {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  price: number;
  packSize: number;
  packUnit: "g" | "kg" | "ml" | "L" | "pcs";
  images: string[];
  category: Types.ObjectId;
  stock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, unique: true, sparse: true, immutable: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    packSize: { type: Number, required: true, min: 0.001, default: 1 },
    packUnit: { type: String, required: true, enum: ["g", "kg", "ml", "L", "pcs"], default: "pcs" },
    images: { type: [String], default: [] },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Product = model<ProductDocument>("Product", productSchema);
