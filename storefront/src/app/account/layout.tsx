"use client";

import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { RequireAuth } from "@/components/require-auth";
import { LoadingState } from "@/components/state";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <RequireAuth>
        <div className="page-container py-8">
          <div className="grid gap-8 md:grid-cols-[280px_1fr]">
            <AccountNav />
            <div>{children}</div>
          </div>
        </div>
      </RequireAuth>
    </Suspense>
  );
}
