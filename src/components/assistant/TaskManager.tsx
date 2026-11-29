
"use client";

import { useCallback, useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  difficulty: "easy" | "medium" | "hard";
  due_at: string | null;
  completed_at?: string | null;
  is_completed?: boolean;
  completed?: boolean;
};

function isTaskCompleted(task: Task) {
  return (
    Boolean(task.completed_at) ||
    Boolean(task.is_completed) ||
    Boolean(task.completed)
  );
}

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      const response = await fetch("/api/tasks", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load tasks.");
      }

      setTasks(data.tasks ?? []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void loadTasks();
    }, 0);

    const handleRefresh = () => {
      void loadTasks();
    };

    window.addEventListener("tasks-updated", handleRefresh);

    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener("tasks-updated", handleRefresh);
    };
  }, [loadTasks]);

  async function completeTask(taskId: string) {
    if (completingId !== null) return;

    setCompletingId(taskId);
    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ taskId }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Unable to complete task.");
      }

      await loadTasks();

      window.dispatchEvent(new Event("game-data-updated"));
      window.dispatchEvent(new Event("tasks-updated"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete task."
      );
    } finally {
      setCompletingId(null);
    }
  }

  const activeTasks = tasks.filter(
    (task) => !isTaskCompleted(task)
  );

  const completedTasks = tasks.length - activeTasks.length;

  if (loading) {
    return (
      <div className="p-4 text-sm text-purple-200">
        Loading your tasks... ✨
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-amber-100">
            Your Tasks 📜
          </h2>

          <p className="text-xs text-purple-300">
            {activeTasks.length} active · {completedTasks} completed
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTasks()}
          className="rounded-lg border border-purple-300/30 px-3 py-2 text-xs text-purple-200 hover:bg-purple-800"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/20 bg-red-950/40 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-purple-300/20 bg-purple-950/50 p-6 text-center">
          <p className="text-amber-100">
            Your task book is empty! 🐈
          </p>

          <p className="mt-2 text-xs text-purple-300">
            Chat with Mochi and tell her what you need to get done.
          </p>
        </div>
      ) : (
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {tasks.map((task) => {
            const completed = isTaskCompleted(task);

            return (
              <div
                key={task.id}
                className="rounded-xl border border-purple-300/20 bg-purple-950/60 p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3
                      className={`font-semibold ${
                        completed
                          ? "text-purple-400 line-through"
                          : "text-amber-100"
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="mt-1 text-xs text-purple-200">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0 rounded-full bg-purple-800 px-2 py-1 text-[10px] capitalize text-amber-200">
                    {task.difficulty}
                  </span>
                </div>

                {task.due_at && (
                  <p className="mt-2 text-xs text-purple-300">
                    Due: {new Date(task.due_at).toLocaleString()}
                  </p>
                )}

                {completed ? (
                  <p className="mt-3 text-xs text-green-300">
                    ✓ Completed
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => void completeTask(task.id)}
                    disabled={completingId !== null}
                    className="mt-3 rounded-lg bg-purple-600 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
                  >
                    {completingId === task.id
                      ? "Completing..."
                      : "Complete task"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
