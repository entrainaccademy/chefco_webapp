import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Category } from "../models/Category.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get("/summary", async (_req, res, next) => {
  try {
    const [
      totalOrders,
      totalProducts,
      totalCategories,
      revenueResult,
      statusCounts,
      topProducts,
      distinctCustomers,
    ] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      Category.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Order.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            quantitySold: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 5 },
      ]),
      Order.distinct("customer.phone"),
    ]);

    res.json({
      totalOrders,
      totalProducts,
      totalCategories,
      totalCustomers: distinctCustomers.length,
      totalRevenue: revenueResult[0]?.total ?? 0,
      ordersByStatus: Object.fromEntries(statusCounts.map((entry) => [entry._id, entry.count])),
      topProducts: topProducts.map((entry) => ({
        name: entry._id,
        quantitySold: entry.quantitySold,
        revenue: entry.revenue,
      })),
    });
  } catch (error) {
    next(error);
  }
});
