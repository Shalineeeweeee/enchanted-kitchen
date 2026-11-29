
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [isSignup, setIsSignup] = useState(() => {
  if (typeof window === "undefined") return false;

  return new URLSearchParams(window.location.search).get("mode") === "signup";
  });
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName.trim(),
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setMessage(
            "Your account has been created! Check your email to verify your account."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.replace("/");
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#24182a] px-5 py-10 text-white">

      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/kitchen/kitchen-bg.png')",
        }}
      />

      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-purple-950/50 via-purple-900/10 to-black/70" />

      {/* Magical glow */}
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-purple-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-amber-400/15 blur-[110px]" />

      {/* Login card */}
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-amber-100/25 bg-[#291a30]/65 p-7 shadow-[0_0_60px_rgba(160,100,220,0.2),inset_0_1px_20px_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:p-9">

        {/* Back button */}
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-7 rounded-lg text-sm text-amber-100/70 transition hover:text-amber-200"
        >
          ← Back to the kitchen
        </button>

        {/* Heading */}
        <div className="mb-7 text-center">
          <div className="mb-3 text-4xl text-amber-200 drop-shadow-[0_0_12px_rgba(255,220,140,0.8)]">
            ✦ ✧ ✦
          </div>

          <h1 className="font-serif text-3xl font-bold text-[#fff1c9] drop-shadow-[0_0_12px_rgba(255,220,160,0.3)]">
            The Enchanted Kitchen
          </h1>

          <p className="mt-2 text-sm text-white/65">
            {isSignup
              ? "Begin your magical journey."
              : "Welcome back, little chef."}
          </p>
        </div>

        {/* Login / Signup selector */}
        <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl border border-white/15 bg-black/20 p-1 backdrop-blur-xl">

          <button
            type="button"
            onClick={() => {
              setIsSignup(false);
              setError("");
              setMessage("");
            }}
            className={`rounded-lg border py-2.5 text-sm font-semibold backdrop-blur-xl transition-all duration-300 ${
              !isSignup
                ? "border-amber-200/50 bg-purple-500/30 text-amber-100 shadow-[0_0_18px_rgba(190,130,255,0.2)]"
                : "border-transparent bg-white/5 text-white/50 hover:border-white/20 hover:bg-white/10 hover:text-white"
            }`}
          >
            Log In
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSignup(true);
              setError("");
              setMessage("");
            }}
            className={`rounded-lg border py-2.5 text-sm font-semibold backdrop-blur-xl transition-all duration-300 ${
              isSignup
                ? "border-amber-200/50 bg-purple-500/30 text-amber-100 shadow-[0_0_18px_rgba(190,130,255,0.2)]"
                : "border-transparent bg-white/5 text-white/50 hover:border-white/20 hover:bg-white/10 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {isSignup && (
            <div>
              <label className="mb-2 block text-sm text-amber-100/80">
                Your chef name
              </label>

              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="What should Mochi call you?"
                required
                maxLength={40}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none backdrop-blur-xl transition placeholder:text-white/35 focus:border-amber-200/60 focus:bg-white/10 focus:ring-1 focus:ring-amber-200/20"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-amber-100/80">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none backdrop-blur-xl transition placeholder:text-white/35 focus:border-amber-200/60 focus:bg-white/10 focus:ring-1 focus:ring-amber-200/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-amber-100/80">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              minLength={8}
              autoComplete={isSignup ? "new-password" : "current-password"}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none backdrop-blur-xl transition placeholder:text-white/35 focus:border-amber-200/60 focus:bg-white/10 focus:ring-1 focus:ring-amber-200/20"
            />
          </div>

          {/* Feedback */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200 backdrop-blur-xl"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-xl border border-green-300/20 bg-green-500/10 p-3 text-sm text-green-200 backdrop-blur-xl"
            >
              {message}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="group relative w-full overflow-hidden rounded-xl border border-amber-100/60 bg-gradient-to-br from-amber-200/20 via-purple-400/20 to-fuchsia-400/20 py-3.5 font-bold text-amber-50 shadow-[0_0_25px_rgba(255,205,112,0.2),inset_0_1px_12px_rgba(255,255,255,0.15)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:scale-[1.02] hover:border-white/80 hover:shadow-[0_0_35px_rgba(255,220,140,0.4)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

            <span className="relative">
              {loading
                ? "Please wait..."
                : isSignup
                ? "Create My Account ✨"
                : "Enter the Kitchen ✨"}
            </span>
          </button>

        </form>

        {/* Footer */}
        <p className="mt-7 text-center text-xs tracking-wide text-amber-100/50">
          Your magical adventure awaits.
        </p>

      </section>

      {/* Bottom glow */}
      <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />

    </main>
  );
}
