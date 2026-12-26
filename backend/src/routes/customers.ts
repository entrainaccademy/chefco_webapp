import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Order } from "../models/Order.js";

export const customersRouter = Router();

customersRouter.use(requireAuth);

customersRouter.get("/", async (_req, res, next) => {
  try {
    const customers = await Order.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$customer.phone",
          name: { $first: "$customer.name" },
          address: { $first: "$customer.address" },
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$totalAmount" },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
      { $sort: { lastOrderAt: -1 } },
      {
        $project: {
          _id: 0,
          phone: "$_id",
          name: 1,
          address: 1,
          totalOrders: 1,
          totalSpent: 1,
          lastOrderAt: 1,
        },
      },
    ]);

    res.json({ customers });
  } catch (error) {
    next(error);
  }
});
