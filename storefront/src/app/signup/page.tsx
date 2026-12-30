"use client";

import Link from "next/link";
import Image from "next/image";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, ApiError } from "@/components/auth-context";
import { useCart } from "@/components/cart-context";
import { consumePendingAdd } from "@/components/use-add-to-cart";
import { PasswordToggle } from "@/components/password-toggle";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";

function SignupForm() {
  const { register } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const params = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, phone, password);

      const pending = consumePendingAdd();
      if (pending) {
        try {
          const data = await apiFetch<{ product: Product }>(`/user/products/${pending.productId}`);
          addItem(data.product, pending.quantity);
        } catch {
          // product may no longer exist; ignore
        }
      }

      router.push(pending?.returnTo || params.get("returnTo") || "/account");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create your account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-scene signup-scene">
      <div className="login-scene-curve" aria-hidden="true" />
      <div className="login-decoration login-decoration-left" aria-hidden="true"><Image src="/images/hero-spread.png" alt="" fill sizes="360px" className="object-contain" /></div>
      <div className="login-decoration login-decoration-right" aria-hidden="true"><Image src="/images/hero-chillies.png" alt="" fill sizes="360px" className="object-contain" /></div>
      <div className="login-card">
        <span className="login-card-kicker">CHEFCO</span>
        <h1>Create an account.</h1>
        <p>Shop ingredients and packaging with Chefco.</p>
        <form onSubmit={onSubmit} className="login-form">
          <div>
            <label htmlFor="name">Full name</label>
            <div className="login-input-wrap">
              <input id="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="8" r="3.3" /><path d="M5 20c1.3-3.6 4.3-5 7-5s5.7 1.4 7 5" strokeLinecap="round" /></svg>
            </div>
          </div>
          <div>
            <label htmlFor="email">Email address</label>
            <div className="login-input-wrap">
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
            </div>
          </div>
          <div>
            <label htmlFor="phone">Mobile number</label>
            <div className="login-input-wrap">
              <input id="phone" autoComplete="tel" inputMode="numeric" maxLength={10} required value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.3" /><path d="M11 18.3h2" strokeLinecap="round" /></svg>
            </div>
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <div className="login-input-wrap">
              <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
              <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
            </div>
          </div>
          {error && <p role="alert" className="login-error">{error}</p>}
          <button type="submit" disabled={submitting} className="login-submit">{submitting ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="login-signup">Already have an account? <Link href="/login">Log in</Link></p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
