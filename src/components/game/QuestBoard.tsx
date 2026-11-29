
"use client";

import { useCallback, useEffect, useState } from "react";

type Quest = {
  id: string;
  quest_key: string;
  title: string;
  description: string;
  quest_type: "daily" | "weekly" | "milestone";
  event_key: string;
  progress: number;
  target: number;
  reward_xp: number;
  reward_coins: number;
  period_key: string;
  expires_at: string | null;
  completed_at: string | null;
  claimed_at: string | null;
  created_at: string;
};

type QuestGroup = {
  key: "daily" | "weekly" | "milestone";
  title: string;
  subtitle: string;
  icon: string;
};

const GROUPS: QuestGroup[] = [
  {
    key: "daily",
    title: "Daily Quests",
    subtitle: "Fresh challenges every day",
    icon: "☀️",
  },
  {
    key: "weekly",
    title: "Weekly Quests",
    subtitle: "Bigger goals, bigger rewards",
    icon: "🌙",
  },
  {
    key: "milestone",
    title: "Milestones",
    subtitle: "Permanent achievements",
    icon: "🏆",
  },
];

export default function QuestBoard() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadQuests = useCallback(async () => {
    const response = await fetch("/api/quests", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Couldn't load your quests.");
    }

    setQuests(data.quests ?? []);
    setError("");
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        await loadQuests();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong loading quests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [loadQuests]);

  async function claimReward(quest: Quest) {
    if (
      claimingId ||
      quest.claimed_at ||
      !(quest.completed_at || quest.progress >= quest.target)
    ) {
      return;
    }

    setClaimingId(quest.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/quests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          playerQuestId: quest.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Couldn't claim this reward.");
      }

      await loadQuests();

      window.dispatchEvent(new Event("game-data-updated"));

      setNotice(
        `Claimed ${quest.reward_xp} XP and ${quest.reward_coins} coins!`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong claiming the reward."
      );
    } finally {
      setClaimingId(null);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-amber-200">
        Reading the quest scrolls...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-amber-100">
            Quest Board 📜
          </h2>
          <p className="mt-1 text-sm text-amber-100/60">
            Complete challenges to earn magical rewards.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadQuests()
              .catch((err) =>
                setError(
                  err instanceof Error
                    ? err.message
                    : "Couldn't refresh quests."
                )
              )
              .finally(() => setLoading(false));
          }}
          className="rounded-lg border border-amber-300/30 px-3 py-2 text-sm text-amber-100 hover:bg-purple-800"
        >
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/30 bg-red-950/60 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-emerald-400/30 bg-emerald-950/50 p-3 text-sm text-emerald-200">
          ✨ {notice}
        </div>
      )}

      {GROUPS.map((group) => {
        const groupQuests = quests.filter(
          (quest) => quest.quest_type === group.key
        );

        if (groupQuests.length === 0) return null;

        return (
          <section key={group.key} className="space-y-3">
            <div>
              <h3 className="text-xl font-semibold text-amber-200">
                {group.icon} {group.title}
              </h3>
              <p className="text-xs text-amber-100/50">
                {group.subtitle}
              </p>
            </div>

            <div className="space-y-3">
              {groupQuests.map((quest) => {
                const completed =
                  Boolean(quest.completed_at) ||
                  quest.progress >= quest.target;

                const claimed = Boolean(quest.claimed_at);

                const percentage =
                  quest.target > 0
                    ? Math.min(
                        100,
                        Math.round((quest.progress / quest.target) * 100)
                      )
                    : 0;

                return (
                  <article
                    key={quest.id}
                    className="rounded-xl border border-amber-300/20 bg-purple-900/60 p-4 shadow-lg"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-amber-100">
                          {quest.title}
                        </h4>
                        <p className="mt-1 text-sm text-amber-100/60">
                          {quest.description}
                        </p>
                      </div>

                      <div className="shrink-0 text-right text-xs text-amber-200">
                        <div>✨ {quest.reward_xp} XP</div>
                        <div>🪙 {quest.reward_coins} coins</div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-xs text-amber-100/70">
                        <span>Progress</span>
                        <span>
                          {Math.min(quest.progress, quest.target)} /{" "}
                          {quest.target}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-black/40">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                      {claimed ? (
                        <span className="rounded-lg border border-emerald-400/20 bg-emerald-950/40 px-4 py-2 text-sm text-emerald-300">
                          ✓ Reward claimed
                        </span>
                      ) : completed ? (
                        <button
                          type="button"
                          disabled={claimingId !== null}
                          onClick={() => void claimReward(quest)}
                          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-purple-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {claimingId === quest.id
                            ? "Claiming..."
                            : "Claim Reward ✨"}
                        </button>
                      ) : (
                        <span className="rounded-lg border border-amber-300/20 px-4 py-2 text-sm text-amber-100/50">
                          In progress
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {quests.length === 0 && (
        <p className="py-8 text-center text-amber-100/60">
          No quests available right now. Try refreshing the board.
        </p>
      )}
    </div>
  );
}
