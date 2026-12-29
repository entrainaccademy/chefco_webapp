import { Router } from "express";
import { Settings } from "../../models/Settings.js";

export const userSettingsRouter = Router();

async function getOrCreateSettings() {
  const existing = await Settings.findOne();
  if (existing) return existing;
  return Settings.create({ storeName: "Chefco", deliveryCharge: 0 });
}

/**
 * @openapi
 * /user/settings:
 *   get:
 *     tags: [User Catalog]
 *     summary: Get public store settings (name, contact info, delivery charge)
 *     responses:
 *       200:
 *         description: Store settings
 */
userSettingsRouter.get("/", async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({
      settings: {
        storeName: settings.storeName,
        phone: settings.phone,
        address: settings.address,
        deliveryCharge: settings.deliveryCharge,
        supportEmail: settings.supportEmail,
        whatsappNumber: settings.whatsappNumber,
        aboutUs: settings.aboutUs,
        termsAndConditions: settings.termsAndConditions,
        privacyPolicy: settings.privacyPolicy,
        shippingPolicy: settings.shippingPolicy,
        returnCancellationPolicy: settings.returnCancellationPolicy,
      },
    });
  } catch (error) {
    next(error);
  }
});
