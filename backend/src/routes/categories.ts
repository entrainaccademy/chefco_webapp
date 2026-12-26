import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";
import { slugify, uniqueSlug } from "../utils/slugify.js";

export const categoriesRouter = Router();

categoriesRouter.use(requireAuth);

const categoryInput = z.object({
  name: z.string().trim().min(1),
  image: z.string().trim().optional(),
  isActive: z.boolean().optional(),
});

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
    const slug = await uniqueSlug(data.name, (candidate) =>
      Category.exists({ slug: candidate }).then(Boolean),
    );
    const category = await Category.create({ ...data, slug });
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

    if (data.name && slugify(data.name) !== category.slug.replace(/-\d+$/, "")) {
      category.slug = await uniqueSlug(data.name, async (candidate) => {
        if (candidate === category.slug) return false;
        return Boolean(await Category.exists({ slug: candidate }));
      });
    }

    Object.assign(category, data);
    await category.save();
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
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
