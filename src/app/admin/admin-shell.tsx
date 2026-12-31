"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { NewOrderAlert } from "./new-order-alert";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "grid" },
  { href: "/admin/products", label: "Products", icon: "box" },
  { href: "/admin/categories", label: "Categories", icon: "layers" },
  { href: "/admin/orders", label: "Orders", icon: "bag" },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/audit-logs", label: "Audit logs", icon: "history" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
] as const;

type NavIconName = (typeof NAV_ITEMS)[number]["icon"];

function NavIcon({ name }: { name: NavIconName }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...common}>
      {name === "grid" && <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>}
      {name === "box" && <><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="M3 7v10l9 5 9-5V7M12 12v10"/></>}
      {name === "layers" && <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/></>}
      {name === "bag" && <><path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>}
      {name === "users" && <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3ZM17 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1h-3"/></>}
      {name === "settings" && <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.8-.3l-.2.1a1.7 1.7 0 0 0-1 1.5V21h-2.8v-.9a1.7 1.7 0 0 0-1-1.5l-.2-.1a1.7 1.7 0 0 0-1.8.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.8l-.1-.2a1.7 1.7 0 0 0-1.5-1H5v-2.8h.9a1.7 1.7 0 0 0 1.5-1l.1-.2a1.7 1.7 0 0 0-.3-1.8l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.8.3l.2-.1a1.7 1.7 0 0 0 1-1.5V4h2.8v.9a1.7 1.7 0 0 0 1 1.5l.2.1a1.7 1.7 0 0 0 1.8-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.8l.1.2a1.7 1.7 0 0 0 1.5 1h.9v2.8h-.9a1.7 1.7 0 0 0-1.5 1l-.1.2Z"/></>}
      {name === "history" && <><path d="M3 11a9 9 0 1 1 2.2 6"/><path d="M3 4v7h7M12 7v5l3 2"/></>}
    </svg>
  );
}

interface AdminShellProps {
  admin: { name: string; email: string };
  children: React.ReactNode;
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function navLinks(onNavigate?: () => void) {
    return NAV_ITEMS.map((item) => {
      const active = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);
      return (
        <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${active ? "bg-[#dff3ee] text-[#0d625b] shadow-sm" : "text-[#58736e] hover:bg-[#f0faf7] hover:text-[#0d625b]"}`}>
          <NavIcon name={item.icon} />
          <span>{item.label}</span>
        </Link>
      );
    });
  }

  return (
    <div className="admin-app min-h-screen font-sans lg:flex">
      <NewOrderAlert />
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#d8e8e5] bg-white px-4 py-7 text-[#183735] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Link href="/admin" className="mb-10 block rounded-xl bg-white p-3">
          <Image src="/chefo.jpeg" alt="Chefco Culinary Solutions" width={190} height={66} className="h-auto w-full" priority />
        </Link>
        <nav aria-label="Main navigation" className="flex flex-1 flex-col gap-1">{navLinks()}</nav>
        <div className="rounded-2xl border border-[#d8e8e5] bg-[#f4faf8] p-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dff3ee] font-bold text-[#0d625b]">{admin.name.charAt(0).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{admin.name}</p><p className="truncate text-xs text-[#6c8580]">{admin.email}</p></div>
          </div>
          <button onClick={handleLogout} className="mt-3 w-full rounded-lg border border-[#d8e8e5] bg-white px-3 py-2 text-left text-xs font-semibold text-[#31514c] hover:bg-[#e9f7f3]">Sign out</button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#d8e8e5] bg-white px-4 py-3 text-[#183735] lg:hidden">
        <button onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="flex size-10 shrink-0 items-center justify-center rounded-lg text-[#0d625b] active:bg-[#f0faf7]">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <span className="text-base font-extrabold tracking-tight">CHEFCO <span className="text-xs font-medium text-[#0f766e]">ADMIN</span></span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#dff3ee] text-sm font-bold text-[#0d625b]">{admin.name.charAt(0).toUpperCase()}</span>
      </header>

      <div className={`admin-mobile-overlay lg:hidden${menuOpen ? " is-open" : ""}`} onClick={() => setMenuOpen(false)} aria-hidden={!menuOpen} />
      <aside className={`admin-mobile-drawer flex flex-col bg-white px-4 py-6 text-[#183735] lg:hidden${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mb-6 flex items-center justify-between">
          <Link href="/admin" className="block rounded-xl bg-white p-2" onClick={() => setMenuOpen(false)}>
            <Image src="/chefo.jpeg" alt="Chefco Culinary Solutions" width={150} height={52} className="h-auto w-full" />
          </Link>
          <button onClick={() => setMenuOpen(false)} aria-label="Close menu" className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#58736e] active:bg-[#f0faf7]">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <nav aria-label="Main navigation" className="admin-mobile-scroll flex flex-1 flex-col gap-1 overflow-y-auto">{navLinks(() => setMenuOpen(false))}</nav>
        <div className="mt-4 rounded-2xl border border-[#d8e8e5] bg-[#f4faf8] p-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dff3ee] font-bold text-[#0d625b]">{admin.name.charAt(0).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{admin.name}</p><p className="truncate text-xs text-[#6c8580]">{admin.email}</p></div>
          </div>
          <button onClick={handleLogout} className="mt-3 w-full rounded-lg border border-[#d8e8e5] bg-white px-3 py-2 text-left text-xs font-semibold text-[#31514c] hover:bg-[#e9f7f3]">Sign out</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="admin-mobile-scroll w-full px-5 py-7 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
