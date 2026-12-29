"use client";

import { useState, type FormEvent } from "react";
import type { Address } from "@/lib/types";

export interface AddressFormValues {
  fullName: string;
  phone: string;
  pincode: string;
  houseNo: string;
  street: string;
  city: string;
  state: string;
}

export function AddressForm({
  initial,
  submitLabel = "Save address",
  onSubmit,
  onCancel,
}: {
  initial?: Address;
  submitLabel?: string;
  onSubmit: (values: AddressFormValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<AddressFormValues>({
    fullName: initial?.fullName ?? "",
    phone: initial?.phone ?? "",
    pincode: initial?.pincode ?? "",
    houseNo: initial?.houseNo ?? "",
    street: initial?.street ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof AddressFormValues>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(values.phone)) return setError("Enter a valid 10-digit mobile number");
    if (!/^\d{6}$/.test(values.pincode)) return setError("Enter a valid 6-digit PIN code");

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Full name</label>
          <input required value={values.fullName} onChange={(e) => set("fullName", e.target.value)} className="field" />
        </div>
        <div>
          <label className="label">Mobile number</label>
          <input required inputMode="numeric" maxLength={10} value={values.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} className="field" />
        </div>
      </div>

      <div>
        <label className="label">House / Building</label>
        <input required value={values.houseNo} onChange={(e) => set("houseNo", e.target.value)} className="field" />
      </div>
      <div>
        <label className="label">Street / Area</label>
        <input required value={values.street} onChange={(e) => set("street", e.target.value)} className="field" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">City</label>
          <input required value={values.city} onChange={(e) => set("city", e.target.value)} className="field" />
        </div>
        <div>
          <label className="label">State</label>
          <input required value={values.state} onChange={(e) => set("state", e.target.value)} className="field" />
        </div>
        <div>
          <label className="label">PIN code</label>
          <input required inputMode="numeric" maxLength={6} value={values.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, ""))} className="field" />
        </div>
      </div>

      {error && <p role="alert" className="field-error">{error}</p>}

      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn btn-outline">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
