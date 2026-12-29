"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-context";
import { LoadingState } from "@/components/state";
import { apiFetch, ApiError } from "@/lib/api";

export default function ProfilePage() {
  const { customer, loading, refresh } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
    }
  }, [customer]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSubmitting(true);
    try {
      await apiFetch("/user/auth/me", { method: "PUT", body: JSON.stringify({ name, phone }) });
      await refresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update your profile");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !customer) return <LoadingState />;

  return (
    <div className="card p-8">
      <h1 className="text-xl font-bold text-[var(--text-main)]">Personal Information</h1>

      <form onSubmit={onSubmit} className="mt-6 max-w-sm space-y-4">
        <div>
          <label className="label">Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="field" />
        </div>
        <div>
          <label className="label">Email</label>
          <input value={customer.email} disabled className="field opacity-60" />
        </div>
        <div>
          <label className="label">Mobile number</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} maxLength={10} required className="field" />
        </div>

        {error && <p role="alert" className="field-error">{error}</p>}
        {saved && <p className="text-sm font-semibold text-green-700">Saved.</p>}

        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
