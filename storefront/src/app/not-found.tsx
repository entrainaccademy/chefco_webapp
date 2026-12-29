import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-6xl font-bold text-[var(--primary)]">404</p>
      <h1 className="mt-3 text-xl font-bold text-[var(--text-main)]">Page not found</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">The page you're looking for doesn't exist or has moved.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to Home</Link>
    </div>
  );
}
