import type { RequestHandler } from "express";
import { AUTH_COOKIE_NAME, verifyAdminToken } from "../utils/jwt.js";
import { HttpError } from "./errors.js";

declare module "express-serve-static-core" {
  interface Request {
    adminId?: string;
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    next(new HttpError(401, "Not authenticated"));
    return;
  }

  try {
    const payload = verifyAdminToken(token);
    req.adminId = payload.adminId;
    next();
  } catch {
    next(new HttpError(401, "Invalid or expired session"));
  }
};
