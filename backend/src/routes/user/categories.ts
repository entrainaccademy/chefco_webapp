import { Router } from "express";
import { HttpError } from "../../middleware/errors.js";
import { Category } from "../../models/Category.js";

export const userCategoriesRouter = Router();

/**
 * @openapi
 * /user/categories:
 *   get:
 *     tags: [User Catalog]
 *     summary: List active categories
 *     responses:
 *       200:
 *         description: List of active categories
 */
userCategoriesRouter.get("/", async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/categories/{slug}:
 *   get:
 *     tags: [User Catalog]
 *     summary: Get an active category by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: The category
 *       404:
 *         description: Category not found
 */
userCategoriesRouter.get("/:slug", async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) throw new HttpError(404, "Category not found");
    res.json({ category });
  } catch (error) {
    next(error);
  }
});
