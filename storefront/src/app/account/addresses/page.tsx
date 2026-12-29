"use client";

import { useEffect, useState } from "react";
import { AddressForm, type AddressFormValues } from "@/components/address-form";
import { EmptyState, LoadingState } from "@/components/state";
import { apiFetch, ApiError } from "@/lib/api";
import type { Address } from "@/lib/types";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await apiFetch<{ addresses: Address[] }>("/user/addresses");
    setAddresses(data.addresses);
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof ApiError ? err.message : "Could not load addresses"));
  }, []);

  async function create(values: AddressFormValues) {
    await apiFetch("/user/addresses", { method: "POST", body: JSON.stringify(values) });
    await load();
    setAdding(false);
  }

  async function update(id: string, values: AddressFormValues) {
    await apiFetch(`/user/addresses/${id}`, { method: "PUT", body: JSON.stringify(values) });
    await load();
    setEditing(null);
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this address?")) return;
    await apiFetch(`/user/addresses/${id}`, { method: "DELETE" });
    await load();
  }

  async function makeDefault(id: string) {
    await apiFetch(`/user/addresses/${id}/default`, { method: "PATCH" });
    await load();
  }

  return (
    <div className="card p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--text-main)]">Addresses</h1>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="link text-sm">
            + Add address
          </button>
        )}
      </div>

      {error && <p role="alert" className="field-error mt-4">{error}</p>}

      {adding && (
        <div className="mt-5 max-w-lg">
          <AddressForm submitLabel="Add address" onSubmit={create} onCancel={() => setAdding(false)} />
        </div>
      )}

      {addresses === null ? (
        <LoadingState />
      ) : addresses.length === 0 && !adding ? (
        <div className="mt-6">
          <EmptyState title="No saved addresses" description="Add one so checkout is quicker next time." />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {addresses.map((address) =>
            editing === address._id ? (
              <div key={address._id} className="max-w-lg rounded-2xl border border-[var(--border)] p-4">
                <AddressForm initial={address} onSubmit={(values) => update(address._id, values)} onCancel={() => setEditing(null)} />
              </div>
            ) : (
              <div key={address._id} className="rounded-2xl border border-[var(--border)] p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[var(--text-main)]">
                      {address.fullName} · {address.phone}
                      {address.isDefault && <span className="ml-2 rounded-full bg-[var(--soft-pink)] px-2 py-0.5 text-xs font-bold text-[var(--primary)]">Default</span>}
                    </p>
                    <p className="mt-1 text-[var(--text-muted)]">
                      {address.houseNo}, {address.street}, {address.city}, {address.state} - {address.pincode}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                  <button type="button" onClick={() => setEditing(address._id)} className="link">Edit</button>
                  {!address.isDefault && (
                    <button type="button" onClick={() => makeDefault(address._id)} className="link">Set as default</button>
                  )}
                  <button type="button" onClick={() => remove(address._id)} className="text-[var(--error)]">Delete</button>
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
