import { API_URL } from "@/lib/api";
import { EmptyState } from "@/components/state";
import type { StoreSettings } from "@/lib/types";

async function getSettings(): Promise<StoreSettings | null> {
  const res = await fetch(`${API_URL}/user/settings`, { next: { revalidate: 300 } });
  if (!res.ok) return null;
  const data = await res.json();
  return data.settings;
}

export async function PolicyPage({ title, field }: { title: string; field: keyof StoreSettings }) {
  const settings = await getSettings();
  const content = settings?.[field] as string | undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">{title}</h1>
      <div className="mt-6">
        {content ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)]">{content}</p>
        ) : (
          <EmptyState title="Content coming soon" description="This page hasn't been published yet." />
        )}
      </div>
    </div>
  );
}
