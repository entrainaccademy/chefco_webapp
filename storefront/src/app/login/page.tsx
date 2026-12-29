"use client";

import Link from "next/link";
import Image from "next/image";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { useCart } from "@/components/cart-context";
import { consumePendingAdd } from "@/components/use-add-to-cart";
import { PasswordToggle } from "@/components/password-toggle";
import { ApiError, apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";

function LoginForm() {
  const { login } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);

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
      setError(err instanceof ApiError ? err.message : "Could not log in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-scene">
      <div className="login-scene-curve" aria-hidden="true" />
      <div className="login-decoration login-decoration-left" aria-hidden="true"><Image src="/images/hero-savory-powders.png" alt="" fill sizes="360px" className="object-contain" /></div>
      <div className="login-decoration login-decoration-right" aria-hidden="true"><Image src="/images/hero-syrups.png" alt="" fill sizes="360px" className="object-contain" /></div>
      <div className="login-card">
        <span className="login-card-kicker">CHEFCO</span>
        <h1>Welcome back.</h1>
        <p>Log in to your account</p>
        <form onSubmit={onSubmit} className="login-form">
          <div>
            <label htmlFor="email">Email address</label>
            <div className="login-input-wrap">
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
            </div>
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <div className="login-input-wrap">
              <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
              <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
            </div>
          </div>
          <Link href="/contact" className="login-help">Need help signing in?</Link>
          {error && <p role="alert" className="login-error">{error}</p>}
          <button type="submit" disabled={submitting} className="login-submit">{submitting ? "Logging in…" : "Log in"}</button>
        </form>
        <p className="login-signup">New to Chefco? <Link href="/signup">Create an account</Link></p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
