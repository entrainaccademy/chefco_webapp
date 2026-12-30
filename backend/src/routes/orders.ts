import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { ORDER_STATUSES, Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { emitNewOrder, onNewOrder } from "../events/orderEvents.js";
import { generateOrderNumber } from "../utils/orderNumber.js";
import { canUpdateOrderStatus } from "../utils/orderStatus.js";
import { releaseStock, reserveStock } from "../utils/stock.js";
import { recordAudit } from "../utils/audit.js";

export const ordersRouter = Router();

ordersRouter.use(requireAuth);

const orderInput = z.object({
  customer: z.object({
    name: z.string().trim().min(1),
    phone: z.string().trim().min(1),
    address: z.string().trim().optional(),
  }),
  items: z
    .array(
      z.object({
        product: z.string().min(1),
        quantity: z.number().int().min(1),
      }),
    )
    .min(1),
  notes: z.string().trim().optional(),
});

const statusInput = z.object({
  status: z.enum(ORDER_STATUSES),
});

ordersRouter.get("/", async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === "string") {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

/** Server-Sent Events stream: pushes an event each time a new order is placed, for the admin to alert on. */
ordersRouter.get("/stream", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.write(": connected\n\n");

  const unsubscribe = onNewOrder((order) => {
    res.write(`event: new-order\ndata: ${JSON.stringify(order)}\n\n`);
  });

  const heartbeat = setInterval(() => res.write(": ping\n\n"), 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

ordersRouter.get("/:id", async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw new HttpError(404, "Order not found");
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

ordersRouter.post("/", async (req, res, next) => {
  try {
    const data = orderInput.parse(req.body);

    const productIds = data.items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const productById = new Map(products.map((product) => [product._id.toString(), product]));

    const items = data.items.map((item) => {
      const product = productById.get(item.product);
      if (!product) throw new HttpError(400, `Product ${item.product} does not exist`);
      return {
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: item.quantity,
      };
    });

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderNumber = await generateOrderNumber();

    await reserveStock(items, false);
    let order;
    try {
      order = await Order.create({
      orderNumber,
      customer: data.customer,
      items,
      totalAmount,
      stockReserved: true,
      notes: data.notes,
      });
    } catch (error) {
      await releaseStock(items);
      throw error;
    }

    await recordAudit(req, { action: "Created", entityType: "order", entityId: order._id.toString(), entityLabel: order.orderNumber, details: `${items.length} item(s); total ₹${totalAmount.toFixed(2)}` });
    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
});

ordersRouter.patch("/:id/status", async (req, res, next) => {
  try {
    const { status } = statusInput.parse(req.body);
    const current = await Order.findById(req.params.id);
    if (!current) throw new HttpError(404, "Order not found");
    if (!canUpdateOrderStatus(current.status, status)) {
      throw new HttpError(409, `Cannot change order from ${current.status} to ${status}`);
    }
    const order = await Order.findOneAndUpdate(
      { _id: current._id, status: current.status },
      { status },
      { new: true },
    );
    if (!order) throw new HttpError(409, "Order status changed. Refresh and try again");
    if (status === "cancelled" && order.stockReserved) await releaseStock(order.items);
    await recordAudit(req, { action: "Status changed", entityType: "order", entityId: order._id.toString(), entityLabel: order.orderNumber, details: `${current.status} → ${status}` });
    res.json({ order });
  } catch (error) {
    next(error);
  }
});
