import { HttpError } from "../middleware/errors.js";
import { Product } from "../models/Product.js";

interface StockItem {
  product: { toString(): string };
  name: string;
  quantity: number;
}

function quantities(items: StockItem[]) {
  const byProduct = new Map<string, { name: string; quantity: number }>();
  for (const item of items) {
    const id = item.product.toString();
    const previous = byProduct.get(id);
    byProduct.set(id, { name: item.name, quantity: (previous?.quantity ?? 0) + item.quantity });
  }
  return [...byProduct].sort(([a], [b]) => a.localeCompare(b));
}

export async function releaseStock(items: StockItem[]) {
  for (const [id, item] of quantities(items)) {
    await Product.updateOne({ _id: id }, { $inc: { stock: item.quantity } });
  }
}

/** Each decrement checks current stock in MongoDB, so concurrent orders cannot oversell. */
export async function reserveStock(items: StockItem[], activeOnly: boolean) {
  const reserved: StockItem[] = [];
  try {
    for (const [id, item] of quantities(items)) {
      const result = await Product.updateOne(
        { _id: id, ...(activeOnly ? { isActive: true } : {}), stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      );
      if (!result.modifiedCount) {
        const product = await Product.findById(id).select("stock");
        throw new HttpError(409, `${item.name}: only ${product?.stock ?? 0} in stock`);
      }
      reserved.push({ product: id, name: item.name, quantity: item.quantity });
    }
  } catch (error) {
    await releaseStock(reserved);
    throw error;
  }
}
