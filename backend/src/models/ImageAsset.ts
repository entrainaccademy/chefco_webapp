import { Schema, model } from "mongoose";

export interface ImageAssetDocument {
  data: Buffer;
  contentType: string;
  createdAt: Date;
}

const imageAssetSchema = new Schema<ImageAssetDocument>({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const ImageAsset = model<ImageAssetDocument>("ImageAsset", imageAssetSchema);
