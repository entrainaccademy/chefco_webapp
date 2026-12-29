export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-[var(--text-muted)]">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-[var(--border)] bg-[var(--section)] px-6 py-14 text-center">
      <p className="text-base font-semibold text-[var(--text-main)]">{title}</p>
      {description && <p className="mt-1 text-sm text-[var(--text-muted)]">{description}</p>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-2xl border border-[var(--error)]/30 bg-[#fdeceb] px-6 py-8 text-center">
      <p className="text-sm font-semibold text-[var(--error)]">{message}</p>
    </div>
  );
}
