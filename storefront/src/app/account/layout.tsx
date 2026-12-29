"use client";

import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { RequireAuth } from "@/components/require-auth";
import { LoadingState } from "@/components/state";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <RequireAuth>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <AccountNav />
            <div>{children}</div>
          </div>
        </div>
      </RequireAuth>
    </Suspense>
  );
}
