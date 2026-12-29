"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-context";
import { EmptyState, LoadingState } from "@/components/state";
import { apiFetch, ApiError } from "@/lib/api";
import type { Faq, StoreSettings } from "@/lib/types";

export default function HelpPage() {
  const { customer } = useAuth();
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ settings: StoreSettings }>("/user/settings").then((data) => setSettings(data.settings));
  }, []);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setEmail(customer.email);
      setPhone(customer.phone);
    }
  }, [customer]);

  useEffect(() => {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    apiFetch<{ faqs: Faq[] }>(`/user/help/faqs${query}`).then((data) => setFaqs(data.faqs));
  }, [search]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/user/help/support", {
        method: "POST",
        body: JSON.stringify({ name, email, phone: phone || undefined, message }),
      });
      setSubmitted(true);
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit your request");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">Help &amp; Support</h1>

      <section className="mt-8">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Frequently asked questions</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="search"
          placeholder="Search FAQs"
          aria-label="Search FAQs"
          className="field mt-3"
        />
        <div className="mt-4 space-y-3">
          {faqs === null ? (
            <LoadingState />
          ) : faqs.length === 0 ? (
            <EmptyState title="No FAQs found" description="Try a different search, or contact us below." />
          ) : (
            faqs.map((faq) => (
              <details key={faq._id} className="card p-4">
                <summary className="cursor-pointer font-semibold text-[var(--text-main)]">{faq.question}</summary>
                <p className="mt-2 text-sm text-[var(--text-muted)]">{faq.answer}</p>
              </details>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Contact us</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-[var(--text-muted)]">
          {settings?.phone && <span>Phone: <a href={`tel:${settings.phone}`} className="link">{settings.phone}</a></span>}
          {settings?.supportEmail && <span>Email: <a href={`mailto:${settings.supportEmail}`} className="link">{settings.supportEmail}</a></span>}
          {settings?.whatsappNumber && (
            <span>
              WhatsApp: <a href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="link">{settings.whatsappNumber}</a>
            </span>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Send us a message</h2>
        {submitted ? (
          <p className="card mt-3 p-5 text-sm font-semibold text-green-700">
            Thanks — we received your message and will get back to you soon.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-3 max-w-md space-y-4">
            <div>
              <label className="label">Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label">Phone (optional)</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label">Message</label>
              <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="field" />
            </div>

            {error && <p role="alert" className="field-error">{error}</p>}

            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
