import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { Settings } from "../models/Settings.js";
import { recordAudit } from "../utils/audit.js";

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

const settingsInput = z.object({
  storeName: z.string().trim().min(1),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  deliveryCharge: z.number().min(0),
  supportEmail: z.string().trim().email().optional(),
  whatsappNumber: z.string().trim().optional(),
  aboutUs: z.string().trim().optional(),
  termsAndConditions: z.string().trim().optional(),
  privacyPolicy: z.string().trim().optional(),
  shippingPolicy: z.string().trim().optional(),
  returnCancellationPolicy: z.string().trim().optional(),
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
    const previous = settings.toObject();
    Object.assign(settings, data);
    await settings.save();
    const changed = Object.keys(data).filter((key) => JSON.stringify(previous[key as keyof typeof previous]) !== JSON.stringify(settings.get(key)));
    if (changed.length) await recordAudit(req, { action: "Updated", entityType: "settings", entityId: settings._id.toString(), entityLabel: "Store settings", details: `Changed: ${changed.join(", ")}` });
    res.json({ settings });
  } catch (error) {
    next(error);
  }
});
