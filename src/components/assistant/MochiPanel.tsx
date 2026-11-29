
"use client";

import { useCallback, useEffect, useState } from "react";

type Props = {
  onClose: () => void;
};

type GameProgress = {
  level: number;
  xp: number;
  coins: number;
  tasks_completed: number;
};

type Task = {
  id: string;
  title: string;
  description?: string | null;
  difficulty: "easy" | "medium" | "hard";
  due_at?: string | null;
  completed: boolean;
  completed_at?: string | null;
};

type GameData = {
  progress: GameProgress;
  unlockedRecipes: string[];
};

type Tab = "Chat" | "Tasks" | "Today" | "Quests" | "Progress";

const INITIAL_PROGRESS: GameProgress = {
  level: 1,
  xp: 0,
  coins: 100,
  tasks_completed: 0,
};

const RECIPE_MILESTONES = [
  { count: 3, name: "Moonberry Tart", key: "moonberry-tart" },
  { count: 6, name: "Enchanted Herb Soup", key: "herb-soup" },
  { count: 10, name: "Sunhoney Pudding", key: "sunhoney-pudding" },
];

const REWARDS = {
  easy: { xp: 10, coins: 5 },
  medium: { xp: 20, coins: 10 },
  hard: { xp: 35, coins: 20 },
};

export default function MochiPanel({ onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Tasks");

  const [progress, setProgress] =
    useState<GameProgress>(INITIAL_PROGRESS);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [unlockedRecipes, setUnlockedRecipes] = useState<string[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] =
    useState<"easy" | "medium" | "hard">("medium");
  const [dueAt, setDueAt] = useState("");

  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [chatMessage, setChatMessage] = useState("");

  // Fetch tasks and game progress.
  const loadData = useCallback(async () => {
    try {
      const [taskResponse, gameResponse] = await Promise.all([
        fetch("/api/tasks", { cache: "no-store" }),
        fetch("/api/game", { cache: "no-store" }),
      ]);

      const taskData = await taskResponse.json();
      const gameData: GameData = await gameResponse.json();

      if (!taskResponse.ok) {
        throw new Error(taskData.error || "Couldn't load your tasks.");
      }

      if (!gameResponse.ok) {
        throw new Error(
          gameData && "error" in gameData
            ? String(gameData.error)
            : "Couldn't load your game progress."
        );
      }

      setTasks(
        Array.isArray(taskData)
          ? taskData
          : taskData.tasks ?? []
      );

      setProgress(gameData.progress);
      setUnlockedRecipes(gameData.unlockedRecipes ?? []);
      setMessage("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Couldn't load Mochi's data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load.
  useEffect(() => {
  const timer = window.setTimeout(() => {
    void loadData();
  }, 0);

  return () => window.clearTimeout(timer);
}, [loadData]);
  // Create a new task.
  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || saving) return;

    setSaving(true);
    setMessage("");
    setNotice("");

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          difficulty,
          dueAt: dueAt || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Couldn't create your task.");
      }

      setTitle("");
      setDescription("");
      setDueAt("");

      await loadData();
      setNotice("A new quest has been added! ✨");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Couldn't create task."
      );
    } finally {
      setSaving(false);
    }
  }

  // Complete a task and receive rewards.
  async function completeTask(taskId: string) {
    if (saving) return;

    setSaving(true);
    setMessage("");
    setNotice("");

    try {
      const response = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Couldn't complete this task."
        );
      }

      await loadData();

      const xp = result.xp_awarded ?? 0;
      const coins = result.coins_awarded ?? 0;

      if (
        Array.isArray(result.newly_unlocked) &&
        result.newly_unlocked.length > 0
      ) {
        setNotice(
          `New recipe unlocked! ${result.newly_unlocked.join(", ")} 🎉`
        );
      } else {
        setNotice(
          `Quest completed! +${xp} XP and +${coins} coins! 🌟`
        );
      }

      window.dispatchEvent(new Event("game-data-updated"));
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Couldn't complete task."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete a task.
  async function deleteTask(taskId: string) {
    if (saving) return;

    setSaving(true);
    setMessage("");
    setNotice("");

    try {
      const response = await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Couldn't delete task."
        );
      }

      await loadData();
      setNotice("Quest removed.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Couldn't delete task."
      );
    } finally {
      setSaving(false);
    }
  }

  const activeTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  const todayTasks = activeTasks.filter((task) => {
    if (!task.due_at) return false;

    const today = new Date();
    const due = new Date(task.due_at);

    return (
      today.getFullYear() === due.getFullYear() &&
      today.getMonth() === due.getMonth() &&
      today.getDate() === due.getDate()
    );
  });

  const xpInLevel = progress.xp % 100;

  const tabs: Tab[] = [
    "Chat",
    "Tasks",
    "Today",
    "Quests",
    "Progress",
  ];

  return (
    <section className="fixed bottom-24 right-6 z-[190] flex max-h-[80vh] w-[min(420px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-amber-300/30 bg-[#1b1027] text-amber-50 shadow-[0_0_35px_rgba(160,100,255,0.25)]">

      {/* HEADER */}
      <header className="flex items-center justify-between border-b border-amber-300/20 bg-purple-950/80 p-4">
        <div>
          <h2 className="font-serif text-xl text-amber-100">
            Mochi 🐈
          </h2>
          <p className="text-xs text-white/50">
            Your magical productivity companion
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-2 text-white/60 hover:bg-white/10 hover:text-white"
          aria-label="Close Mochi panel"
        >
          ✕
        </button>
      </header>

      {/* TABS */}
      <nav className="flex gap-1 overflow-x-auto border-b border-amber-300/20 bg-black/20 p-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs transition ${
              activeTab === tab
                ? "bg-purple-700 text-amber-100"
                : "text-white/50 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* NOTICES */}
      {(message || notice) && (
        <div className="mx-3 mt-3 rounded-lg border border-amber-300/20 bg-purple-900/70 p-3 text-xs text-amber-100">
          {message || notice}
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setNotice("");
            }}
            className="float-right ml-2"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* CONTENT */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-white/50">
            Mochi is preparing your kitchen... 🐾
          </p>
        ) : (
          <>
            {/* CHAT */}
            {activeTab === "Chat" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-purple-300/20 bg-purple-950/60 p-4">
                  <p className="text-sm text-amber-100">
                    Nyaa! Welcome back! 🐈
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-white/60">
                    I&apos;m here to help you organise your quests and keep
                    track of your progress. My AI conversation features
                    are coming soon!
                  </p>
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();

                    if (!chatMessage.trim()) return;

                    setNotice("Mochi's AI chat is coming soon! 🐈");
                    setChatMessage("");
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={chatMessage}
                    onChange={(event) =>
                      setChatMessage(event.target.value)
                    }
                    placeholder="Talk to Mochi..."
                    className="min-w-0 flex-1 rounded-xl border border-purple-300/20 bg-purple-950/60 px-3 py-3 text-sm outline-none placeholder:text-white/35 focus:border-amber-300/50"
                  />

                  <button
                    type="submit"
                    className="rounded-xl bg-purple-700 px-4 text-amber-100 hover:bg-purple-600"
                  >
                    ✦
                  </button>
                </form>
              </div>
            )}

            {/* TASKS */}
            {activeTab === "Tasks" && (
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-amber-100">
                  Your Quests 📜
                </h3>

                <form
                  onSubmit={createTask}
                  className="space-y-3 rounded-xl border border-amber-300/20 bg-purple-950/50 p-3"
                >
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="What do you need to do?"
                    maxLength={120}
                    required
                    className="w-full rounded-lg border border-purple-300/20 bg-black/30 p-3 text-sm outline-none placeholder:text-white/35 focus:border-amber-300/50"
                  />

                  <textarea
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    placeholder="Add a description (optional)"
                    rows={2}
                    className="w-full resize-none rounded-lg border border-purple-300/20 bg-black/30 p-3 text-sm outline-none placeholder:text-white/35 focus:border-amber-300/50"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={difficulty}
                      onChange={(event) =>
                        setDifficulty(
                          event.target.value as "easy" | "medium" | "hard"
                        )
                      }
                      className="rounded-lg border border-purple-300/20 bg-purple-950 p-2 text-sm"
                    >
                      <option value="easy">Easy · 10 XP</option>
                      <option value="medium">Medium · 20 XP</option>
                      <option value="hard">Hard · 35 XP</option>
                    </select>

                    <input
                      type="datetime-local"
                      value={dueAt}
                      onChange={(event) => setDueAt(event.target.value)}
                      className="min-w-0 rounded-lg border border-purple-300/20 bg-purple-950 p-2 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving || !title.trim()}
                    className="w-full rounded-lg border border-amber-300/30 bg-purple-700 p-3 text-sm font-semibold text-amber-100 hover:bg-purple-600 disabled:opacity-50"
                  >
                    {saving ? "Please wait..." : "+ Add Quest"}
                  </button>
                </form>

                <div className="space-y-2">
                  <h4 className="text-xs uppercase tracking-wider text-white/45">
                    Active quests · {activeTasks.length}
                  </h4>

                  {activeTasks.length === 0 && (
                    <p className="rounded-xl bg-purple-950/40 p-4 text-center text-sm text-white/50">
                      No active quests. Add one above! ✨
                    </p>
                  )}

                  {activeTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl border border-amber-300/15 bg-purple-950/50 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-semibold text-amber-100">
                            {task.title}
                          </p>

                          {task.description && (
                            <p className="mt-1 text-xs text-white/50">
                              {task.description}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-purple-200">
                            {task.difficulty.toUpperCase()} ·{" "}
                            +{REWARDS[task.difficulty].xp} XP ·{" "}
                            +{REWARDS[task.difficulty].coins} coins
                          </p>

                          {task.due_at && (
                            <p className="mt-1 text-xs text-white/40">
                              Due: {new Date(task.due_at).toLocaleString()}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void completeTask(task.id)}
                          className="shrink-0 rounded-lg bg-emerald-800/60 px-3 py-2 text-xs text-emerald-100 hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Complete
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void deleteTask(task.id)}
                        className="mt-2 text-xs text-red-300/60 hover:text-red-300 disabled:opacity-50"
                      >
                        Delete quest
                      </button>
                    </div>
                  ))}
                </div>

                {completedTasks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs uppercase tracking-wider text-white/45">
                      Completed · {completedTasks.length}
                    </h4>

                    {completedTasks.slice(0, 5).map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between rounded-lg bg-black/20 p-3"
                      >
                        <span className="text-sm text-white/50 line-through">
                          {task.title}
                        </span>
                        <span className="text-emerald-300">✓</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TODAY */}
            {activeTab === "Today" && (
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-amber-100">
                  Today&apos;s Quests ☀️
                </h3>

                {todayTasks.length === 0 ? (
                  <p className="rounded-xl bg-purple-950/50 p-5 text-center text-sm text-white/50">
                    Nothing due today. Enjoy a little magic! ✨
                  </p>
                ) : (
                  todayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-amber-300/15 bg-purple-950/50 p-3"
                    >
                      <div>
                        <p className="text-sm text-amber-100">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-white/45">
                          {task.difficulty} quest
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void completeTask(task.id)}
                        className="rounded-lg bg-purple-700 px-3 py-2 text-xs text-amber-100 hover:bg-purple-600 disabled:opacity-50"
                      >
                        Complete
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* QUESTS */}
            {activeTab === "Quests" && (
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-amber-100">
                  Recipe Milestones 🏆
                </h3>

                <p className="text-xs text-white/50">
                  Complete real-life tasks to unlock magical recipes.
                </p>

                {RECIPE_MILESTONES.map((milestone) => {
                  const unlocked = unlockedRecipes.includes(milestone.key);
                  const remaining = Math.max(
                    0,
                    milestone.count - progress.tasks_completed
                  );

                  return (
                    <div
                      key={milestone.key}
                      className="rounded-xl border border-amber-300/20 bg-purple-950/50 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-amber-100">
                            {milestone.name}
                          </p>
                          <p className="mt-1 text-xs text-white/45">
                            {unlocked
                              ? "Recipe unlocked!"
                              : `${remaining} more tasks to unlock`}
                          </p>
                        </div>

                        <span className="text-2xl">
                          {unlocked ? "🔓" : "🔒"}
                        </span>
                      </div>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-400 to-amber-300"
                          style={{
                            width: `${
                              Math.min(
                                100,
                                (progress.tasks_completed / milestone.count) * 100
                              )
                            }%`,
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-white/40">
                        {Math.min(
                          progress.tasks_completed,
                          milestone.count
                        )}{" "}
                        / {milestone.count} tasks
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PROGRESS */}
            {activeTab === "Progress" && (
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-amber-100">
                  Your Journey 🌟
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-3">
                    <p className="text-xs text-white/50">Level</p>
                    <p className="mt-1 text-2xl font-bold text-amber-100">
                      {progress.level}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-3">
                    <p className="text-xs text-white/50">Total XP</p>
                    <p className="mt-1 text-2xl font-bold text-amber-100">
                      {progress.xp}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-3">
                    <p className="text-xs text-white/50">Coins</p>
                    <p className="mt-1 text-2xl font-bold text-amber-100">
                      {progress.coins} 🪙
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300/20 bg-purple-950/40 p-3">
                    <p className="text-xs text-white/50">Tasks completed</p>
                    <p className="mt-1 text-2xl font-bold text-amber-100">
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
                  onClick={() => void loadData()}
                  className="w-full rounded-xl border border-amber-300/25 bg-purple-800/40 p-3 text-xs text-amber-100 hover:bg-purple-700/50"
                >
                  ↻ Refresh progress
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
