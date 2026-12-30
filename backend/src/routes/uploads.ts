import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { ImageAsset } from "../models/ImageAsset.js";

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
    const asset = await ImageAsset.create({ data: req.file.buffer, contentType: req.file.mimetype });
    res.status(201).json({ url: `/uploads/${asset._id}` });
  } catch (error) {
    next(error);
  }
});
