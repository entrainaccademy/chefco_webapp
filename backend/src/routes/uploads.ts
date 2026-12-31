import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { ImageAsset } from "../models/ImageAsset.js";
import { cloudinaryEnabled, uploadBufferToCloudinary } from "../config/cloudinary.js";

export const uploadsRouter = Router();

uploadsRouter.use(requireAuth);

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      cb(new HttpError(400, "Only JPEG, PNG, WEBP or GIF images are allowed"));
      return;
    }
    cb(null, true);
  },
});

uploadsRouter.post("/", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) throw new HttpError(400, "No file uploaded");

    if (cloudinaryEnabled) {
      const url = await uploadBufferToCloudinary(req.file.buffer);
      res.status(201).json({ url });
      return;
    }

    // Falls back to MongoDB storage when Cloudinary isn't configured (e.g. local dev).
    const asset = await ImageAsset.create({ data: req.file.buffer, contentType: req.file.mimetype });
    res.status(201).json({ url: `/uploads/${asset._id}` });
  } catch (error) {
    next(error);
  }
});
