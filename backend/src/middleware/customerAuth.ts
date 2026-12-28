import type { RequestHandler } from "express";
import { CUSTOMER_AUTH_COOKIE_NAME, verifyCustomerToken } from "../utils/jwt.js";
import { HttpError } from "./errors.js";

declare module "express-serve-static-core" {
  interface Request {
    customerId?: string;
  }
}

export const requireCustomerAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[CUSTOMER_AUTH_COOKIE_NAME];

  if (!token) {
    next(new HttpError(401, "Not authenticated"));
    return;
  }

  try {
    const payload = verifyCustomerToken(token);
    req.customerId = payload.customerId;
    next();
  } catch {
    next(new HttpError(401, "Invalid or expired session"));
  }
};
