import { Router } from "express";
import { z } from "zod";
import { Faq } from "../../models/Faq.js";
import { SupportRequest } from "../../models/SupportRequest.js";

export const userHelpRouter = Router();

const supportRequestInput = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().optional(),
  message: z.string().trim().min(1),
});

/**
 * @openapi
 * /user/help/faqs:
 *   get:
 *     tags: [User Help]
 *     summary: List active FAQs, optionally filtered by a search term
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Matched against the question and answer text
 *     responses:
 *       200:
 *         description: List of active FAQs
 */
userHelpRouter.get("/faqs", async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = { isActive: true };

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const term = req.query.search.trim();
      filter.$or = [{ question: { $regex: term, $options: "i" } }, { answer: { $regex: term, $options: "i" } }];
    }

    const faqs = await Faq.find(filter).sort({ order: 1, createdAt: 1 });
    res.json({ faqs });
  } catch (error) {
    next(error);
  }
});

/**
 * @openapi
 * /user/help/support:
 *   post:
 *     tags: [User Help]
 *     summary: Submit a support request
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, message]
 *             properties:
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               phone: { type: string }
 *               message: { type: string }
 *     responses:
 *       201:
 *         description: Support request submitted
 */
userHelpRouter.post("/support", async (req, res, next) => {
  try {
    const data = supportRequestInput.parse(req.body);
    const supportRequest = await SupportRequest.create({
      ...data,
      customerId: req.customerId,
    });
    res.status(201).json({ supportRequest });
  } catch (error) {
    next(error);
  }
});
