
"use client";

import { useState } from "react";

type Tab = "Chat" | "Tasks" | "Today" | "Quests" | "Progress";

type Props = {
  onClose: () => void;
};

export default function MochiPanel({ onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Chat");
  const [message, setMessage] = useState("");

  const tabs: Tab[] = ["Chat", "Tasks", "Today", "Quests", "Progress"];

  return (
    <section className="absolute bottom-20 right-0 z-[200] flex h-[min(570px,75dvh)] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-amber-300/40 bg-[#291923]/95 shadow-[0_0_40px_rgba(150,80,220,0.3)] backdrop-blur-2xl">

      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-amber-300/20 bg-purple-950/50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/50 bg-purple-800 text-2xl shadow-[0_0_15px_rgba(200,130,255,0.4)]">
            🐈
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-amber-100">
              Mochi ✨
            </h2>
            <p className="text-xs text-green-300">Your magical companion</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg px-3 py-2 text-amber-100/70 transition hover:bg-white/10 hover:text-white"
          aria-label="Close Mochi"
        >
          ✕
        </button>
      </header>

      {/* Navigation */}
      <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-amber-300/20 bg-black/10 p-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              activeTab === tab
                ? "border border-amber-300/40 bg-purple-700/60 text-amber-100"
                : "text-white/55 hover:bg-white/5 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">

        {activeTab === "Chat" && (
          <div className="space-y-4">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-purple-300/20 bg-purple-800/40 p-4">
              <p className="text-sm leading-relaxed text-amber-50">
                Welcome back, little chef! ✨
                <br /><br />
                I&apos;m Mochi, your magical companion. I can help you organise
                your day, manage your tasks and turn your achievements
                into magical adventures!
              </p>
            </div>

            <p className="text-center text-xs text-white/35">
              Your adventure starts with a little planning.
            </p>
          </div>
        )}

        {activeTab === "Tasks" && (
          <div>
            <h3 className="mb-2 font-serif text-lg text-amber-100">
              Your Tasks
            </h3>
            <p className="text-sm text-white/60">
              Your personal task manager will live here.
            </p>
          </div>
        )}

        {activeTab === "Today" && (
          <div>
            <h3 className="mb-2 font-serif text-lg text-amber-100">
              Today&apos;s Schedule
            </h3>
            <p className="text-sm text-white/60">
              Your daily plans and priorities will appear here.
            </p>
          </div>
        )}

        {activeTab === "Quests" && (
          <div>
            <h3 className="mb-2 font-serif text-lg text-amber-100">
              Your Active Quests
            </h3>
            <p className="text-sm text-white/60">
              Complete real-world tasks to earn magical rewards.
            </p>
          </div>
        )}

        {activeTab === "Progress" && (
          <div>
            <h3 className="mb-2 font-serif text-lg text-amber-100">
              Your Journey
            </h3>
            <p className="text-sm text-white/60">
              Your XP, levels, achievements and milestones will appear here.
            </p>
          </div>
        )}
      </div>

      {/* Chat input */}
      {activeTab === "Chat" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!message.trim()) return;
            setMessage("");
          }}
          className="flex shrink-0 gap-2 border-t border-amber-300/20 bg-black/20 p-3"
        >
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Talk to Mochi..."
            className="min-w-0 flex-1 rounded-xl border border-purple-300/20 bg-purple-950/60 px-3 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-amber-300/50"
          />

          <button
            type="submit"
            disabled={!message.trim()}
            className="rounded-xl border border-amber-300/40 bg-purple-700 px-4 text-amber-100 transition hover:bg-purple-600 disabled:opacity-40"
          >
            ✦
          </button>
        </form>
      )}
    </section>
  );
}
