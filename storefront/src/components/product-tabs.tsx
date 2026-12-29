"use client";

import { useState } from "react";
import Link from "next/link";

interface Tab {
  label: string;
  content: React.ReactNode;
}

export function ProductTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="mt-8">
      <div className="flex gap-6 border-b border-[var(--border)]">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setActive(i)}
            className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold ${active === i ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--text-muted)]"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pt-5 text-sm leading-relaxed text-[var(--text-muted)]">{tabs[active]?.content}</div>
    </div>
  );
}

export function PolicyLinks() {
  return (
    <p className="mt-2">
      Read our full <Link href="/shipping" className="link">shipping policy</Link> and{" "}
      <Link href="/returns" className="link">return &amp; cancellation policy</Link>.
    </p>
  );
}
