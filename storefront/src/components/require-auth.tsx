"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./auth-context";
import { LoadingState } from "./state";

/**
 * Guards a page client-side. The storefront and backend live on different
 * domains in production, so the customer session cookie is never visible to
 * this app's own server — an edge/proxy-based redirect would always see
 * "logged out" there. Checking auth in the browser (where the cookie is
 * actually sent cross-site to the API) is the only reliable way to gate.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { customer, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !customer) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
    }
  }, [loading, customer, pathname, router]);

  if (loading || !customer) return <LoadingState />;
  return <>{children}</>;
}
