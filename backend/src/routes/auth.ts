import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Admin } from "../models/Admin.js";
import { AUTH_COOKIE_NAME, signAdminToken } from "../utils/jwt.js";
import { verifyPassword } from "../utils/password.js";

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const admin = await Admin.findOne({ email });
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = signAdminToken({ adminId: admin._id.toString() });
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
    res.json({ admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, { httpOnly: true, sameSite: "lax", secure: env.NODE_ENV === "production" });
  res.status(204).end();
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.adminId);
    if (!admin) {
      throw new HttpError(401, "Not authenticated");
    }
    res.json({ admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (error) {
    next(error);
  }
});
