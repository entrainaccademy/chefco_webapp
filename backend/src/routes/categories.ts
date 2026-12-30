import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { slugify, uniqueSlug } from "../utils/slugify.js";
import { recordAudit } from "../utils/audit.js";

export const categoriesRouter = Router();

categoriesRouter.use(requireAuth);

const categoryInput = z.object({
  name: z.string().trim().min(1),
  image: z.string().trim().optional(),
  isActive: z.boolean().optional(),
});

async function assertUniqueName(name: string, exceptId?: string) {
  const exactName = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  const existing = await Category.exists({ name: exactName, ...(exceptId ? { _id: { $ne: exceptId } } : {}) });
  if (existing) throw new HttpError(409, "A category with this name already exists");
}

categoriesRouter.get("/", async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.get("/:id", async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw new HttpError(404, "Category not found");
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.post("/", async (req, res, next) => {
  try {
    const data = categoryInput.parse(req.body);
    await assertUniqueName(data.name);
    const slug = await uniqueSlug(data.name, (candidate) =>
      Category.exists({ slug: candidate }).then(Boolean),
    );
    const category = await Category.create({ ...data, slug });
    await recordAudit(req, { action: "Created", entityType: "category", entityId: category._id.toString(), entityLabel: category.name });
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.put("/:id", async (req, res, next) => {
  try {
    const data = categoryInput.partial().parse(req.body);
    const category = await Category.findById(req.params.id);
    if (!category) throw new HttpError(404, "Category not found");
    if (data.name) await assertUniqueName(data.name, req.params.id);
    const previous = category.toObject();

    if (data.name && slugify(data.name) !== category.slug.replace(/-\d+$/, "")) {
      category.slug = await uniqueSlug(data.name, async (candidate) => {
        if (candidate === category.slug) return false;
        return Boolean(await Category.exists({ slug: candidate }));
      });
    }

    Object.assign(category, data);
    await category.save();
    const changed = Object.keys(data).filter((key) => JSON.stringify(previous[key as keyof typeof previous]) !== JSON.stringify(category.get(key)));
    if (changed.length) await recordAudit(req, { action: "Updated", entityType: "category", entityId: category._id.toString(), entityLabel: category.name, details: `Changed: ${changed.join(", ")}` });
    res.json({ category });
  } catch (error) {
    next(error);
  }
});

categoriesRouter.delete("/:id", async (req, res, next) => {
  try {
    const inUse = await Product.exists({ category: req.params.id });
    if (inUse) {
      throw new HttpError(409, "Cannot delete a category that still has products");
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw new HttpError(404, "Category not found");
    await recordAudit(req, { action: "Deleted", entityType: "category", entityId: category._id.toString(), entityLabel: category.name });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
