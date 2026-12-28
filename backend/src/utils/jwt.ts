import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AdminTokenPayload {
  adminId: string;
}

export function signAdminToken(payload: AdminTokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] });
}

export function verifyAdminToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as AdminTokenPayload;
}

export const AUTH_COOKIE_NAME = "chefco_admin_token";

export interface CustomerTokenPayload {
  customerId: string;
}

export function signCustomerToken(payload: CustomerTokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] });
}

export function verifyCustomerToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as CustomerTokenPayload;
}

export const CUSTOMER_AUTH_COOKIE_NAME = "chefco_customer_token";
