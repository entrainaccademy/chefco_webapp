import { Router } from "express";
import { z } from "zod";
import { requireCustomerAuth } from "../../middleware/customerAuth.js";
import { HttpError } from "../../middleware/errors.js";
import { Customer, formatAddress } from "../../models/Customer.js";
import { Order } from "../../models/Order.js";
import { Product } from "../../models/Product.js";
import { emitNewOrder } from "../../events/orderEvents.js";
import { generateOrderNumber } from "../../utils/orderNumber.js";
import { releaseStock, reserveStock } from "../../utils/stock.js";

export const userOrdersRouter = Router();

userOrdersRouter.use(requireCustomerAuth);

const orderInput = z.object({
  items: z
    .array(
      z.object({
        product: z.string().min(1),
        quantity: z.number().int().min(1),
      }),
    )
    .min(1),
  addressId: z.string().min(1),
  notes: z.string().trim().optional(),
});

/**
 * @openapi
 * /user/orders:
 *   get:
 *     tags: [User Orders]
 *     summary: List the logged-in customer's orders
 *     security: [{ customerCookieAuth: [] }]
 *     responses:
 *       200:
 *         description: List of the customer's orders
 *       401:
 *         description: Not authenticated
 */
userOrdersRouter.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({ customerId: req.customerId }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/orders/{id}:
 *   get:
 *     tags: [User Orders]
 *     summary: Get one of the logged-in customer's orders
 *     security: [{ customerCookieAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: The order
 *       404:
 *         description: Order not found
 */
userOrdersRouter.get("/:id", async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customerId: req.customerId });
    if (!order) throw new HttpError(404, "Order not found");
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/orders:
 *   post:
 *     tags: [User Orders]
 *     summary: Place a new order as the logged-in customer
 *     security: [{ customerCookieAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [product, quantity]
 *                   properties:
 *                     product: { type: string }
 *                     quantity: { type: integer, minimum: 1 }
 *               addressId: { type: string, description: 'One of the customer''s saved address ids' }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: A product in the order does not exist, or the address id is unknown
 *       401:
 *         description: Not authenticated
 */
userOrdersRouter.post("/", async (req, res, next) => {
  try {
    const data = orderInput.parse(req.body);

    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    const address = customer.addresses.id(data.addressId);
    if (!address) throw new HttpError(400, "Unknown delivery address");

    const productIds = data.items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true });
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

    await reserveStock(items, true);
    let order;
    try {
      order = await Order.create({
      orderNumber,
      customerId: customer._id,
      customer: {
        name: customer.name,
        phone: customer.phone,
        address: formatAddress(address),
      },
      items,
      totalAmount,
      stockReserved: true,
      notes: data.notes,
      });
    } catch (error) {
      await releaseStock(items);
      throw error;
    }

    emitNewOrder(order);
    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/orders/{id}/cancel:
 *   patch:
 *     tags: [User Orders]
 *     summary: Cancel one of the logged-in customer's orders (only while pending)
 *     security: [{ customerCookieAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order cancelled
 *       404:
 *         description: Order not found
 *       409:
 *         description: Order can no longer be cancelled
 */
userOrdersRouter.patch("/:id/cancel", async (req, res, next) => {
  try {
    const current = await Order.findOne({ _id: req.params.id, customerId: req.customerId });
    if (!current) throw new HttpError(404, "Order not found");
    if (current.status !== "pending") {
      throw new HttpError(409, "Order can no longer be cancelled");
    }

    const order = await Order.findOneAndUpdate(
      { _id: current._id, status: "pending" },
      { status: "cancelled" },
      { new: true },
    );
    if (!order) throw new HttpError(409, "Order status changed. Refresh and try again");
    if (order.stockReserved) await releaseStock(order.items);
    res.json({ order });
  } catch (error) {
    next(error);
  }
});
