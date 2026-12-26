import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { Settings } from "../models/Settings.js";

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

const settingsInput = z.object({
  storeName: z.string().trim().min(1),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  deliveryCharge: z.number().min(0),
});

async function getOrCreateSettings() {
  const existing = await Settings.findOne();
  if (existing) return existing;
  return Settings.create({ storeName: "Chefco", deliveryCharge: 0 });
}

settingsRouter.get("/", async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ settings });
  } catch (error) {
    next(error);
  }
});

settingsRouter.put("/", async (req, res, next) => {
  try {
    const data = settingsInput.parse(req.body);
    const settings = await getOrCreateSettings();
    Object.assign(settings, data);
    await settings.save();
    res.json({ settings });
  } catch (error) {
    next(error);
  }
});
