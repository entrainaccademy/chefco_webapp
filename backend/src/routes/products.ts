import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { slugify, uniqueSlug } from "../utils/slugify.js";
import { ensureProductSkus, nextProductSku } from "../utils/productSku.js";
import { recordAudit } from "../utils/audit.js";

export const productsRouter = Router();

productsRouter.use(requireAuth);

const productInput = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  price: z.number().min(0),
  packSize: z.number().positive().default(1),
  packUnit: z.enum(["g", "kg", "ml", "L", "pcs"]).default("pcs"),
  images: z.array(z.string().trim()).default([]),
  category: z.string().min(1),
  stock: z.number().int().min(0).default(0),
  isActive: z.boolean().optional(),
});

async function assertCategoryExists(categoryId: string) {
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) throw new HttpError(400, "Category does not exist");
}

productsRouter.get("/", async (req, res, next) => {
  try {
    await ensureProductSkus();
    const filter: Record<string, unknown> = {};
    if (typeof req.query.category === "string") {
      filter.category = req.query.category;
    }
    const products = await Product.find(filter).populate("category").sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

productsRouter.get("/:id", async (req, res, next) => {
  try {
    await ensureProductSkus();
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) throw new HttpError(404, "Product not found");
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

productsRouter.post("/", async (req, res, next) => {
  try {
    const data = productInput.parse(req.body);
    await assertCategoryExists(data.category);

    const slug = await uniqueSlug(data.name, (candidate) =>
      Product.exists({ slug: candidate }).then(Boolean),
    );
    const sku = await nextProductSku();
    const product = await Product.create({ ...data, slug, sku });
    await recordAudit(req, { action: "Created", entityType: "product", entityId: product._id.toString(), entityLabel: product.name, details: `SKU ${sku}; stock ${product.stock}` });
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
});

productsRouter.put("/:id", async (req, res, next) => {
  try {
    const data = productInput.partial().parse(req.body);
    if (data.category) await assertCategoryExists(data.category);

    const product = await Product.findById(req.params.id);
    if (!product) throw new HttpError(404, "Product not found");
    const previous = product.toObject();

    if (data.name && slugify(data.name) !== product.slug.replace(/-\d+$/, "")) {
      product.slug = await uniqueSlug(data.name, async (candidate) => {
        if (candidate === product.slug) return false;
        return Boolean(await Product.exists({ slug: candidate }));
      });
    }

    Object.assign(product, data);
    await product.save();
    const changed = Object.keys(data).filter((key) => JSON.stringify(previous[key as keyof typeof previous]) !== JSON.stringify(product.get(key)));
    if (changed.length) await recordAudit(req, { action: "Updated", entityType: "product", entityId: product._id.toString(), entityLabel: product.name, details: `Changed: ${changed.join(", ")}` });
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

productsRouter.delete("/:id", async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new HttpError(404, "Product not found");
    await recordAudit(req, { action: "Deleted", entityType: "product", entityId: product._id.toString(), entityLabel: product.name });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
