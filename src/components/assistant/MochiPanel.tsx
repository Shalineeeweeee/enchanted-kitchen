
"use client";

import { useCallback, useEffect, useState } from "react";
import AssistantChat from "@/components/assistant/AssistantChat";
import TaskManager from "@/components/assistant/TaskManager";
import QuestBoard from "@/components/game/QuestBoard";

type Props = {
  onClose: () => void;
};

type Tab = "Chat" | "Tasks" | "Quests" | "Progress";

type GameProgress = {
  level: number;
  xp: number;
  coins: number;
  tasks_completed: number;
};

const INITIAL_PROGRESS: GameProgress = {
  level: 1,
  xp: 0,
  coins: 100,
  tasks_completed: 0,
};

export default function MochiPanel({ onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Chat");
  const [progress, setProgress] =
    useState<GameProgress>(INITIAL_PROGRESS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProgress = useCallback(async () => {
    try {
      const response = await fetch("/api/game", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Couldn't load game progress.");
      }

      if (data.progress) {
        setProgress(data.progress);
      }

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't load progress."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProgress();
    }, 0);

    const refresh = () => {
      void loadProgress();
    };

    window.addEventListener("game-data-updated", refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("game-data-updated", refresh);
    };
  }, [loadProgress]);

  const tabs: Tab[] = ["Chat", "Tasks", "Quests", "Progress"];

  const xpInLevel = progress.xp % 100;

  return (
    <section className="fixed bottom-24 right-6 z-[190] flex max-h-[80vh] w-[min(600px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-amber-300/30 bg-[#1b1027] text-amber-50 shadow-[0_0_35px_rgba(160,100,255,0.25)]">

      {/* HEADER */}
      <header className="flex shrink-0 items-center justify-between border-b border-amber-300/20 bg-purple-950/80 p-4">
        <div>
          <h2 className="font-serif text-2xl text-amber-100">
            Mochi 🐈
          </h2>
          <p className="text-sm text-white/50">
            Your magical productivity companion
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Mochi panel"
          className="rounded-lg px-3 py-2 text-xl text-white/60 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </header>

      {/* TABS */}
      <nav className="grid shrink-0 grid-cols-4 gap-1 border-b border-amber-300/20 bg-black/20 p-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-2 py-3 text-sm transition ${
              activeTab === tab
                ? "bg-purple-700 text-amber-100"
                : "text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* TAB CONTENT */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">

        {activeTab === "Chat" && <AssistantChat />}

        {activeTab === "Tasks" && <TaskManager />}

        {activeTab === "Quests" && <QuestBoard />}

        {activeTab === "Progress" && (
          <div className="space-y-4">
            <h3 className="font-serif text-xl text-amber-100">
              Your Journey 🌟
            </h3>

            {loading ? (
              <p className="py-6 text-center text-sm text-white/50">
                Loading your progress... ✨
              </p>
            ) : (
              <>
                {error && (
                  <p className="rounded-lg bg-red-950/40 p-3 text-sm text-red-200">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-4">
                    <p className="text-xs text-white/50">Level</p>
                    <p className="mt-1 text-3xl font-bold text-amber-100">
                      {progress.level}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-4">
                    <p className="text-xs text-white/50">Total XP</p>
                    <p className="mt-1 text-3xl font-bold text-amber-100">
                      {progress.xp}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-4">
                    <p className="text-xs text-white/50">Coins</p>
                    <p className="mt-1 text-3xl font-bold text-amber-100">
                      {progress.coins} 🪙
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-4">
                    <p className="text-xs text-white/50">
                      Tasks completed
                    </p>
                    <p className="mt-1 text-3xl font-bold text-amber-100">
                      {progress.tasks_completed}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-amber-100">
                      Level {progress.level}
                    </span>
                    <span className="text-white/50">
                      {xpInLevel} / 100 XP
                    </span>
                  </div>

                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-400 to-amber-300 transition-all"
                      style={{ width: `${xpInLevel}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-white/45">
                    {100 - xpInLevel} XP until your next level.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void loadProgress()}
                  className="w-full rounded-xl border border-amber-300/25 bg-purple-800/40 p-3 text-sm text-amber-100 hover:bg-purple-700/50"
                >
                  ↻ Refresh progress
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
