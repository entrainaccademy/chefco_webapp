import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE_NAME = "chefco_admin_token";

export function proxy(request: NextRequest) {
  const hasToken = request.cookies.has(AUTH_COOKIE_NAME);

  if (request.nextUrl.pathname.startsWith("/admin") && !hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (request.nextUrl.pathname === "/login" && hasToken) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
