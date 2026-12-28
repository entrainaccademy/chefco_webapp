"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[52%_48%]">
      <section className="relative flex min-h-[300px] flex-col overflow-hidden bg-white px-7 pb-3 pt-7 sm:min-h-[390px] sm:px-12 sm:pt-10 lg:min-h-screen lg:px-14 lg:pb-8">
        <div className="relative z-10 w-fit">
          <Image src="/chefo.jpeg" alt="Chefco Culinary Solutions" width={220} height={76} priority className="h-auto w-[190px] mix-blend-multiply sm:w-[220px]" />
        </div>
        <div className="pointer-events-none absolute -left-8 top-[30%] size-16 rounded-full bg-[#d8eee8] opacity-50 sm:left-8" />
        <div className="pointer-events-none absolute right-[12%] top-[13%] size-10 rounded-full bg-[#bde3d9] opacity-70" />
        <div className="pointer-events-none absolute bottom-[12%] right-[5%] size-20 rounded-full bg-[#d8eee8] opacity-50" />
        <div className="relative mx-auto flex w-full max-w-[720px] flex-1 items-center justify-center">
          <Image
            src="/images/login-groceries.svg"
            alt="Illustration of a grocery bag with fresh food"
            width={720}
            height={620}
            priority
            className="max-h-[250px] w-full object-contain sm:max-h-[350px] lg:max-h-[min(70vh,620px)]"
          />
        </div>
        <p className="relative z-10 hidden text-sm font-medium tracking-wide text-[#657d79] lg:block">A simpler way to run your store.</p>
      </section>

      <section className="flex flex-col items-center justify-center bg-[#f0f8f6] px-5 py-12 text-[#183735] sm:px-12 lg:px-16">
        <div className="w-full max-w-[430px] rounded-3xl border border-[#d8e8e5] bg-white p-7 shadow-[0_20px_60px_rgba(15,88,81,0.08)] sm:p-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-[#0f766e]">Chefco Admin</p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Welcome back</h1>
          <p className="mt-3 text-sm text-[#657d79]">Sign in to manage your store.</p>
          <form onSubmit={handleSubmit} className="mt-9 space-y-6">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#31514c]">Email address</label>
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@chefco.com" className="w-full rounded-xl border border-[#c7ddd8] bg-white px-4 py-3.5 text-sm text-[#183735] placeholder:text-[#8aa29d] outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/20" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#31514c]">Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-[#c7ddd8] bg-white px-4 py-3.5 pr-16 text-sm text-[#183735] placeholder:text-[#8aa29d] outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/20" />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-black hover:text-[#0f766e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]">
                  {showPassword ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c5 0 9 4 10 7a12.4 12.4 0 0 1-3.2 4.5M6.2 6.2C4.1 7.6 2.7 9.7 2 12c1 3 5 7 10 7 1.8 0 3.5-.5 4.9-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#a34550]">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0f766e] px-4 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_4px_0_#0c514b] transition hover:bg-[#115e59] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f766e] disabled:cursor-wait disabled:opacity-60">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="mt-9 text-center text-xs text-[#879b97]">For authorized Chefco staff only</p>
        </div>
      </section>
    </main>
  );
}
