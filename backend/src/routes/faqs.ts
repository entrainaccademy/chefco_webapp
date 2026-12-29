import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Faq } from "../models/Faq.js";

export const faqsRouter = Router();

faqsRouter.use(requireAuth);

const faqInput = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

faqsRouter.get("/", async (_req, res, next) => {
  try {
    const faqs = await Faq.find().sort({ order: 1, createdAt: 1 });
    res.json({ faqs });
  } catch (error) {
    next(error);
  }
});

faqsRouter.post("/", async (req, res, next) => {
  try {
    const data = faqInput.parse(req.body);
    const faq = await Faq.create(data);
    res.status(201).json({ faq });
  } catch (error) {
    next(error);
  }
});

faqsRouter.put("/:id", async (req, res, next) => {
  try {
    const data = faqInput.partial().parse(req.body);
    const faq = await Faq.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!faq) throw new HttpError(404, "FAQ not found");
    res.json({ faq });
  } catch (error) {
    next(error);
  }
});

faqsRouter.delete("/:id", async (req, res, next) => {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);
    if (!faq) throw new HttpError(404, "FAQ not found");
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
