"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { LoadingState } from "@/components/state";

export default function AccountOverviewPage() {
  const { customer, loading } = useAuth();

  if (loading) return <LoadingState />;
  if (!customer) return null;

  return (
    <div className="card p-8">
      <h1 className="text-xl font-bold text-[var(--text-main)]">Hi, {customer.name.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">{customer.email}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/account/profile" className="rounded-2xl border border-[var(--border)] p-4 hover:bg-[var(--section)]">
          <p className="font-semibold text-[var(--text-main)]">Personal Information</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Update your name and phone number</p>
        </Link>
        <Link href="/account/orders" className="rounded-2xl border border-[var(--border)] p-4 hover:bg-[var(--section)]">
          <p className="font-semibold text-[var(--text-main)]">My Orders</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Track your current and past orders</p>
        </Link>
        <Link href="/account/addresses" className="rounded-2xl border border-[var(--border)] p-4 hover:bg-[var(--section)]">
          <p className="font-semibold text-[var(--text-main)]">Addresses</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Manage your delivery addresses</p>
        </Link>
        <Link href="/help" className="rounded-2xl border border-[var(--border)] p-4 hover:bg-[var(--section)]">
          <p className="font-semibold text-[var(--text-main)]">Help &amp; Support</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">FAQs and contact options</p>
        </Link>
      </div>
    </div>
  );
}
