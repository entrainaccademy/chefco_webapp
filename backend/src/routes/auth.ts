import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { Admin } from "../models/Admin.js";
import { AUTH_COOKIE_NAME, signAdminToken, verifyAdminToken } from "../utils/jwt.js";
import { verifyPassword } from "../utils/password.js";
import { clearCookieOptions, sessionCookieOptions } from "../utils/cookies.js";
import { recordAudit } from "../utils/audit.js";

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const cookieOptions = sessionCookieOptions(7 * 24 * 60 * 60 * 1000);

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const admin = await Admin.findOne({ email });
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = signAdminToken({ adminId: admin._id.toString() });
    req.adminId = admin._id.toString();
    await recordAudit(req, { action: "Signed in", entityType: "session", entityLabel: "Admin login" });
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
    res.json({ admin: { id: admin._id, name: admin.name, email: admin.email } });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", async (req, res) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (token) {
      req.adminId = verifyAdminToken(token).adminId;
      await recordAudit(req, { action: "Signed out", entityType: "session", entityLabel: "Admin logout" });
    }
  } catch {
    // An expired session can still be cleared.
  }
  res.clearCookie(AUTH_COOKIE_NAME, clearCookieOptions());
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
