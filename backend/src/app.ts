import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { UPLOAD_DIR } from "./config/uploads.js";
import { env } from "./config/env.js";
import { swaggerSpec } from "./config/swagger.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { apiRouter } from "./routes/index.js";
import { ImageAsset } from "./models/ImageAsset.js";
import { isValidObjectId } from "mongoose";

export function createApp() {
  const app = express();

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.use(
    "/uploads",
    (_req, res, next) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(UPLOAD_DIR),
  );

  app.get("/uploads/:id", async (req, res, next) => {
    try {
      if (!isValidObjectId(req.params.id)) { res.status(404).end(); return; }
      const asset = await ImageAsset.findById(req.params.id);
      if (!asset) { res.status(404).end(); return; }
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.type(asset.contentType).send(asset.data);
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api", apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
