import Link from "next/link";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden>›</span>}
          {item.href ? (
            <Link href={item.href} className="hover:text-[var(--primary)]">{item.label}</Link>
          ) : (
            <span className="font-semibold text-[var(--text-main)]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
