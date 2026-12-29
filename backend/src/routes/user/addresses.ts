import { Router } from "express";
import { z } from "zod";
import { requireCustomerAuth } from "../../middleware/customerAuth.js";
import { HttpError } from "../../middleware/errors.js";
import { Customer } from "../../models/Customer.js";

export const userAddressesRouter = Router();

userAddressesRouter.use(requireCustomerAuth);

const addressInput = z.object({
  fullName: z.string().trim().min(1),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Must be a 10-digit mobile number"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Must be a 6-digit PIN code"),
  houseNo: z.string().trim().min(1),
  street: z.string().trim().min(1),
  city: z.string().trim().min(1),
  state: z.string().trim().min(1),
  isDefault: z.boolean().optional(),
});

/**
 * @openapi
 * /user/addresses:
 *   get:
 *     tags: [User Addresses]
 *     summary: List the logged-in customer's saved addresses
 *     security: [{ customerCookieAuth: [] }]
 *     responses:
 *       200:
 *         description: List of saved addresses
 *       401:
 *         description: Not authenticated
 */
userAddressesRouter.get("/", async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");
    res.json({ addresses: customer.addresses });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/addresses:
 *   post:
 *     tags: [User Addresses]
 *     summary: Add a new address for the logged-in customer
 *     security: [{ customerCookieAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, phone, pincode, houseNo, street, city, state]
 *             properties:
 *               fullName: { type: string }
 *               phone: { type: string, pattern: '^\d{10}$' }
 *               pincode: { type: string, pattern: '^\d{6}$' }
 *               houseNo: { type: string }
 *               street: { type: string }
 *               city: { type: string }
 *               state: { type: string }
 *               isDefault: { type: boolean }
 *     responses:
 *       201:
 *         description: Address added
 *       401:
 *         description: Not authenticated
 */
userAddressesRouter.post("/", async (req, res, next) => {
  try {
    const data = addressInput.parse(req.body);
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    const makeDefault = data.isDefault || customer.addresses.length === 0;
    if (makeDefault) {
      customer.addresses.forEach((address) => {
        address.isDefault = false;
      });
    }

    customer.addresses.push({ ...data, isDefault: makeDefault } as never);
    await customer.save();
    res.status(201).json({ addresses: customer.addresses });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/addresses/{id}:
 *   put:
 *     tags: [User Addresses]
 *     summary: Update one of the logged-in customer's addresses
 *     security: [{ customerCookieAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName: { type: string }
 *               phone: { type: string }
 *               pincode: { type: string }
 *               houseNo: { type: string }
 *               street: { type: string }
 *               city: { type: string }
 *               state: { type: string }
 *               isDefault: { type: boolean }
 *     responses:
 *       200:
 *         description: Address updated
 *       404:
 *         description: Address not found
 */
userAddressesRouter.put("/:id", async (req, res, next) => {
  try {
    const data = addressInput.partial().parse(req.body);
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    const address = customer.addresses.id(req.params.id);
    if (!address) throw new HttpError(404, "Address not found");

    if (data.isDefault) {
      customer.addresses.forEach((entry) => {
        entry.isDefault = false;
      });
    }

    Object.assign(address, data);
    await customer.save();
    res.json({ addresses: customer.addresses });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/addresses/{id}:
 *   delete:
 *     tags: [User Addresses]
 *     summary: Delete one of the logged-in customer's addresses
 *     security: [{ customerCookieAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Address deleted
 *       404:
 *         description: Address not found
 */
userAddressesRouter.delete("/:id", async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    const address = customer.addresses.id(req.params.id);
    if (!address) throw new HttpError(404, "Address not found");

    const wasDefault = address.isDefault;
    address.deleteOne();
    if (wasDefault && customer.addresses.length > 0) {
      customer.addresses[0]!.isDefault = true;
    }

    await customer.save();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/addresses/{id}/default:
 *   patch:
 *     tags: [User Addresses]
 *     summary: Set one of the logged-in customer's addresses as the default
 *     security: [{ customerCookieAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Default address updated
 *       404:
 *         description: Address not found
 */
userAddressesRouter.patch("/:id/default", async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.customerId);
    if (!customer) throw new HttpError(401, "Not authenticated");

    const address = customer.addresses.id(req.params.id);
    if (!address) throw new HttpError(404, "Address not found");

    customer.addresses.forEach((entry) => {
      entry.isDefault = entry._id.equals(address._id);
    });

    await customer.save();
    res.json({ addresses: customer.addresses });
  } catch (error) {
    next(error);
  }
});
