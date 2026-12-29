"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth-context";

const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/account/profile", label: "Personal Information" },
  { href: "/account/orders", label: "My Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/help", label: "Help & Support" },
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <nav className="card flex flex-col gap-1.5 p-5">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`rounded-xl px-5 py-3.5 text-base font-semibold ${pathname === link.href ? "bg-[var(--soft-pink)] text-[var(--primary)]" : "text-[var(--text-main)] hover:bg-[var(--section)]"}`}
        >
          {link.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={async () => {
          await logout();
          router.push("/");
        }}
        className="rounded-xl px-5 py-3.5 text-left text-base font-semibold text-[var(--error)] hover:bg-[#fdeceb]"
      >
        Logout
      </button>
    </nav>
  );
}
