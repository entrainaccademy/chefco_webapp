import { env } from "../config/env.js";

/**
 * The frontend (Vercel) and this API (Render) live on different domains in
 * production, so the session cookie must be sent cross-site: that requires
 * SameSite=None, which browsers only honor alongside Secure. Locally the
 * frontend and API share an effective site (both "localhost", just
 * different ports), so Lax works and keeps local HTTP testing simple.
 */
export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
    secure: env.NODE_ENV === "production",
    maxAge,
  };
}

export function clearCookieOptions() {
  const { httpOnly, sameSite, secure } = sessionCookieOptions(0);
  return { httpOnly, sameSite, secure };
}
