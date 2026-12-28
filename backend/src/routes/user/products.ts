import { Router } from "express";
import { HttpError } from "../../middleware/errors.js";
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";

export const userProductsRouter = Router();

/**
 * @openapi
 * /user/products:
 *   get:
 *     tags: [User Catalog]
 *     summary: List active products
 *     parameters:
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Category id or slug to filter by
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search term matched against the product name
 *     responses:
 *       200:
 *         description: List of active products
 */
userProductsRouter.get("/", async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = { isActive: true };

    if (typeof req.query.category === "string" && req.query.category) {
      const raw = req.query.category;
      const category = /^[a-f0-9]{24}$/i.test(raw)
        ? await Category.findOne({ _id: raw, isActive: true })
        : await Category.findOne({ slug: raw, isActive: true });
      if (!category) {
        res.json({ products: [] });
        return;
      }
      filter.category = category._id;
    }

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      filter.name = { $regex: req.query.search.trim(), $options: "i" };
    }

    const products = await Product.find(filter).populate("category").sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/products/{idOrSlug}:
 *   get:
 *     tags: [User Catalog]
 *     summary: Get an active product by id or slug
 *     parameters:
 *       - in: path
 *         name: idOrSlug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: The product
 *       404:
 *         description: Product not found
 */
userProductsRouter.get("/:idOrSlug", async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = /^[a-f0-9]{24}$/i.test(idOrSlug)
      ? { _id: idOrSlug, isActive: true }
      : { slug: idOrSlug, isActive: true };

    const product = await Product.findOne(query).populate("category");
    if (!product) throw new HttpError(404, "Product not found");
    res.json({ product });
  } catch (error) {
    next(error);
  }
});
