"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";

export function CustomerAccountForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/customers/accounts", {
        method: "POST",
        body: JSON.stringify({ name, email, phone, password }),
      });
      router.push("/admin/customers");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} autoComplete="off" className="admin-form space-y-5">
      <div>
        <label htmlFor="name" className="admin-label">Name</label>
        <input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="admin-field" />
      </div>

      <div>
        <label htmlFor="email" className="admin-label">Email</label>
        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="admin-field" />
      </div>

      <div>
        <label htmlFor="phone" className="admin-label">Phone</label>
        <input id="phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="admin-field" />
      </div>

      <div>
        <label htmlFor="password" className="admin-label">Password</label>
        <input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="admin-field" />
        <p className="mt-1 text-xs text-gray-500">At least 8 characters. The customer can sign in with this on the website.</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="admin-btn-primary disabled:opacity-60">
          {saving ? "Saving..." : "Create customer"}
        </button>
        <button type="button" onClick={() => router.push("/admin/customers")} className="admin-btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
