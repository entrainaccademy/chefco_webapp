import { Router } from "express";
import { z } from "zod";
import { env } from "../../config/env.js";
import { requireCustomerAuth } from "../../middleware/customerAuth.js";
import { HttpError } from "../../middleware/errors.js";
import { Customer } from "../../models/Customer.js";
import { CUSTOMER_AUTH_COOKIE_NAME, signCustomerToken } from "../../utils/jwt.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";

export const userAuthRouter = Router();

const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1),
  address: z.string().trim().optional(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const profileInput = z.object({
  name: z.string().trim().min(1).optional(),
  phone: z.string().trim().min(1).optional(),
  address: z.string().trim().optional(),
});

const passwordInput = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function toSafeCustomer(customer: {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
}) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
  };
}

/**
 * @openapi
 * /user/auth/register:
 *   post:
 *     tags: [User Auth]
 *     summary: Register a new customer account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, phone, password]
 *             properties:
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               address: { type: string }
 *               password: { type: string, minLength: 6 }
 *     responses:
 *       201:
 *         description: Account created, session cookie set
 *       409:
 *         description: Email already registered
 */
userAuthRouter.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await Customer.findOne({ email: data.email });
    if (existing) {
      throw new HttpError(409, "An account with this email already exists");
    }

    const passwordHash = await hashPassword(data.password);
    const customer = await Customer.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      passwordHash,
    });

    const token = signCustomerToken({ customerId: customer._id.toString() });
    res.cookie(CUSTOMER_AUTH_COOKIE_NAME, token, cookieOptions);
    res.status(201).json({ customer: toSafeCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/auth/login:
 *   post:
 *     tags: [User Auth]
 *     summary: Log in to a customer account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Logged in, session cookie set
 *       401:
 *         description: Invalid email or password
 */
userAuthRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const customer = await Customer.findOne({ email });
    if (!customer || !(await verifyPassword(password, customer.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }
    if (!customer.isActive) {
      throw new HttpError(403, "This account has been disabled");
    }

    const token = signCustomerToken({ customerId: customer._id.toString() });
    res.cookie(CUSTOMER_AUTH_COOKIE_NAME, token, cookieOptions);
    res.json({ customer: toSafeCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/auth/logout:
 *   post:
 *     tags: [User Auth]
 *     summary: Log out of the current customer session
 *     responses:
 *       204:
 *         description: Logged out
 */
userAuthRouter.post("/logout", (_req, res) => {
  res.clearCookie(CUSTOMER_AUTH_COOKIE_NAME, { httpOnly: true, sameSite: "lax", secure: env.NODE_ENV === "production" });
  res.status(204).end();
});

/**
 * @openapi
 * /user/auth/me:
 *   get:
 *     tags: [User Auth]
 *     summary: Get the logged-in customer's profile
 *     security: [{ customerCookieAuth: [] }]
 *     responses:
 *       200:
 *         description: The current customer
 *       401:
 *         description: Not authenticated
 */
userAuthRouter.get("/me", requireCustomerAuth, async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");
    res.json({ customer: toSafeCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/auth/me:
 *   put:
 *     tags: [User Auth]
 *     summary: Update the logged-in customer's profile
 *     security: [{ customerCookieAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               phone: { type: string }
 *               address: { type: string }
 *     responses:
 *       200:
 *         description: Updated customer
 *       401:
 *         description: Not authenticated
 */
userAuthRouter.put("/me", requireCustomerAuth, async (req, res, next) => {
  try {
    const data = profileInput.parse(req.body);
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    Object.assign(customer, data);
    await customer.save();
    res.json({ customer: toSafeCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/auth/password:
 *   put:
 *     tags: [User Auth]
 *     summary: Change the logged-in customer's password
 *     security: [{ customerCookieAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string, minLength: 6 }
 *     responses:
 *       204:
 *         description: Password changed
 *       401:
 *         description: Current password is incorrect or not authenticated
 */
userAuthRouter.put("/password", requireCustomerAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = passwordInput.parse(req.body);
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    if (!(await verifyPassword(currentPassword, customer.passwordHash))) {
      throw new HttpError(401, "Current password is incorrect");
    }

    customer.passwordHash = await hashPassword(newPassword);
    await customer.save();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
