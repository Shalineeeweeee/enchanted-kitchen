
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import KitchenScene from "@/components/game/KitchenScene";
import MochiCompanion from "@/components/assistant/MochiCompanion";
import { createClient } from "@/lib/supabase/client";

export default function Home() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      authEventReceived = true;

      if (!mounted) return;

      const nextUser = session?.user ?? null;

      setUser(nextUser);
      setAuthLoading(false);

      if (event === "SIGNED_IN" && nextUser) {
        setStarted(true);
      }

      if (event === "SIGNED_OUT") {
        setStarted(false);
        setSettingsOpen(false);
      }
    });

    async function loadUser() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (!mounted || authEventReceived) return;

        const currentUser = error ? null : data.user;

        setUser(currentUser);
        setStarted(Boolean(currentUser));
      } catch (error) {
        console.error("Could not check session:", error);

        if (mounted && !authEventReceived) {
          setUser(null);
          setStarted(false);
        }
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    }

    void loadUser();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const chefName =
    user?.user_metadata?.display_name || "Apprentice Cook";

  function beginAdventure() {
    if (authLoading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    setStarted(true);
  }

  async function handleLogout() {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);

      const { error } = await supabase.auth.signOut({
        scope: "local",
      });

      if (error) {
        throw error;
      }

      setUser(null);
      setStarted(false);
      setSettingsOpen(false);

      router.replace("/");
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutLoading(false);
    }
  }

  if (started && user) {
    return (
      <>
        <KitchenScene />
        <MochiCompanion />
      </>
    );
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#24182a] text-white">
      {/* Background */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/kitchen/kitchen-bg.png')",
        }}
      />

      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-purple-950/40 via-purple-900/10 to-black/70" />

      {/* Magical glow */}
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-purple-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-amber-400/15 blur-[110px]" />

      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="absolute animate-pulse text-amber-200/90"
            style={{
              left: `${(i * 47 + 13) % 100}%`,
              top: `${(i * 31 + 7) % 100}%`,
              fontSize: `${10 + (i % 4) * 5}px`,
              animationDelay: `${(i % 6) * 0.7}s`,
              animationDuration: `${2 + (i % 4)}s`,
              filter: "drop-shadow(0 0 8px #f8d88a)",
            }}
          >
            {i % 2 === 0 ? "✦" : "✧"}
          </span>
        ))}
      </div>

      {/* Top-right navigation */}
      <div className="absolute right-6 top-6 z-30 flex items-center gap-3 sm:right-8 sm:top-8">
        {authLoading ? (
          <span className="rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm text-white/70 backdrop-blur-xl">
            Checking account...
          </span>
        ) : user ? (
          <>
            <span className="hidden rounded-full border border-amber-200/30 bg-white/10 px-4 py-2 text-sm text-amber-100 backdrop-blur-xl sm:block">
              ✨ {chefName}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm text-white/90 shadow-lg backdrop-blur-xl transition hover:border-amber-200/70 hover:bg-white/20 disabled:cursor-wait disabled:opacity-50"
            >
              {logoutLoading ? "Logging out..." : "Log Out"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm text-white/90 shadow-lg backdrop-blur-xl transition hover:border-amber-200/70 hover:bg-white/20"
            >
              Log In
            </button>

            <button
              type="button"
              onClick={() => router.push("/login?mode=signup")}
              className="rounded-full border border-amber-200/60 bg-gradient-to-br from-amber-200/20 via-purple-400/20 to-fuchsia-400/20 px-4 py-2 text-sm font-semibold text-amber-100 shadow-lg backdrop-blur-xl transition hover:border-amber-100 hover:bg-white/20"
            >
              Sign Up
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setSettingsOpen((current) => !current)}
          className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm text-white/90 shadow-lg backdrop-blur-xl transition hover:border-amber-200/70 hover:bg-white/20"
        >
          ⚙ Settings
        </button>
      </div>

      {/* Settings dropdown */}
      {settingsOpen && (
        <div className="absolute right-6 top-20 z-40 w-64 rounded-2xl border border-white/30 bg-purple-950/65 p-5 shadow-2xl backdrop-blur-2xl sm:right-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-amber-100">Settings</h2>

            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label="Close settings"
            >
              ✕
            </button>
          </div>

          {user ? (
            <>
              <p className="text-sm text-white/80">Signed in as</p>

              <p className="mt-1 break-all text-sm text-amber-200">
                {user.email}
              </p>

              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="mt-4 w-full rounded-xl border border-white/25 bg-white/10 py-2 text-sm text-white/90 backdrop-blur-xl transition hover:bg-white/20 disabled:opacity-50"
              >
                {logoutLoading ? "Logging out..." : "Log Out"}
              </button>
            </>
          ) : (
            <p className="text-sm text-white/70">
              Log in to save your magical adventure and player progress.
            </p>
          )}

          <p className="mt-3 text-xs text-amber-200/70">
            The Enchanted Kitchen · Prototype
          </p>
        </div>
      )}

      {/* Main content */}
      <section className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6 text-center">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.45em] text-amber-200 drop-shadow-[0_0_12px_rgba(255,220,140,0.8)] sm:text-sm">
          A Magical Cooking Adventure
        </p>

        <h1 className="font-serif text-4xl font-bold leading-tight text-[#fff1c9] drop-shadow-[0_0_12px_rgba(255,220,160,0.65)] sm:text-6xl md:text-7xl">
          The Enchanted
          <br />
          <span className="text-[#ffe4a6]">Kitchen</span>
        </h1>

        <div className="my-5 flex items-center gap-5 text-amber-300">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-200/80" />
          <span className="animate-pulse text-xl drop-shadow-[0_0_12px_rgba(255,210,120,1)]">
            ✦ ✧ ✦
          </span>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-200/80" />
        </div>

        <p className="mb-7 max-w-xl text-sm leading-relaxed text-white/90 drop-shadow-lg sm:text-base">
          A little magic, a little cooking, and a whole lot of adventure.
          Your journey begins in a tiny enchanted kitchen.
        </p>

        {!authLoading && user && (
          <p className="mb-5 text-sm text-amber-100 drop-shadow-lg">
            Welcome back, {chefName}! ✨
          </p>
        )}

        <button
          type="button"
          onClick={beginAdventure}
          disabled={authLoading}
          className="group relative isolate overflow-hidden rounded-2xl border border-amber-100/70 bg-gradient-to-br from-amber-200/30 via-purple-300/20 to-fuchsia-400/30 px-12 py-3.5 text-lg font-bold tracking-wide text-white shadow-[0_0_25px_rgba(255,205,112,0.35),0_0_70px_rgba(180,120,255,0.2),inset_0_1px_15px_rgba(255,255,255,0.3)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:scale-105 hover:border-white hover:shadow-[0_0_35px_rgba(255,220,140,0.65),0_0_100px_rgba(190,130,255,0.4),inset_0_1px_20px_rgba(255,255,255,0.45)] active:scale-95 disabled:cursor-wait disabled:opacity-60"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

          <span className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/20 to-transparent opacity-70" />

          <span className="relative flex items-center justify-center gap-3">
            <span className="text-xl text-amber-100 drop-shadow-[0_0_10px_rgba(255,220,140,1)]">
              ✧
            </span>

            {authLoading
              ? "Preparing your kitchen..."
              : user
                ? "Continue Adventure"
                : "Begin Adventure"}

            <span className="text-xl text-amber-100 drop-shadow-[0_0_10px_rgba(255,220,140,1)]">
              ✧
            </span>
          </span>
        </button>

        <p className="mt-5 text-xs font-medium tracking-[0.25em] text-amber-100/70">
          YOUR ADVENTURE AWAITS
        </p>
      </section>

      {/* Footer */}
      <div className="absolute bottom-5 right-6 z-10 text-xs tracking-wide text-white/50">
        Early Access · Prototype
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-amber-300/50 to-transparent blur-sm" />
    </main>
  );
}
