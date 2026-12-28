import { Counter } from "../models/Counter.js";
import { Product } from "../models/Product.js";

export async function nextProductSku() {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        "product-sku",
        { $inc: { value: 1 } },
        { upsert: true, new: true },
      );
      if (!counter) throw new Error("Could not generate product SKU");
      return `SKU-${String(counter.value).padStart(6, "0")}`;
    } catch (error) {
      if (attempt === 0 && typeof error === "object" && error !== null && "code" in error && error.code === 11000) continue;
      throw error;
    }
  }
  throw new Error("Could not generate product SKU");
}

// Older products receive a SKU the next time the admin loads products.
export async function ensureProductSkus() {
  const products = await Product.find({ sku: { $exists: false } })
    .select("_id")
    .sort({ createdAt: 1 });

  for (const product of products) {
    const sku = await nextProductSku();
    await Product.updateOne(
      { _id: product._id, sku: { $exists: false } },
      { $set: { sku } },
    );
  }
}
