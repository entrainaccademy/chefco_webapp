import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Order } from "../models/Order.js";
import { Customer } from "../models/Customer.js";
import { hashPassword } from "../utils/password.js";
import { recordAudit } from "../utils/audit.js";

export const customersRouter = Router();

customersRouter.use(requireAuth);

const accountInput = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().min(1),
  password: z.string().min(8),
});

customersRouter.get("/accounts", async (_req, res, next) => {
  try {
    const accounts = await Customer.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json({ accounts });
  } catch (error) {
    next(error);
  }
});

customersRouter.post("/accounts", async (req, res, next) => {
  try {
    const data = accountInput.parse(req.body);
    const existing = await Customer.findOne({ email: data.email });
    if (existing) throw new HttpError(409, "A customer with this email already exists");

    const passwordHash = await hashPassword(data.password);
    const account = await Customer.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
    });

    await recordAudit(req, { action: "Created", entityType: "customer", entityId: account._id.toString(), entityLabel: account.name });
    const { passwordHash: _omit, ...safeAccount } = account.toObject();
    res.status(201).json({ account: safeAccount });
  } catch (error) {
    next(error);
  }
});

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
