
"use client";

import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import QuestBoard from "@/components/game/QuestBoard";
import CookingStation from "@/components/cooking/CookingStation";

type Panel = "cooking" | "recipes" | "quests" | "inventory" | null;

type GameData = {
  displayName: string;
  progress: {
    level: number;
    xp: number;
    coins: number;
    tasks_completed: number;
  };
  inventory: Record<string, number>;
  unlockedRecipes: string[];
};

type CraftResult = {
  total_xp: number;
  total_coins: number;
  level: number;
  inventory: Record<string, number>;
  unlockedRecipes: string[];
};

export default function KitchenScene() {
  const [activePanel, setActivePanel] = useState<Panel>(null);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const gameRequestRef = useRef<Promise<void> | null>(null);

  const loadGame = useCallback(async () => {
    if (gameRequestRef.current) {
      return gameRequestRef.current;
    }

    const request = (async () => {
      const response = await fetch("/api/game", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Couldn't load your saved game.");
      }

      if (
        !data.progress ||
        !data.inventory ||
        !data.unlockedRecipes
      ) {
        throw new Error("The server returned incomplete game data.");
      }

      setGameData(data);
      setError("");
    })();

    gameRequestRef.current = request;

    try {
      await request;
    } finally {
      if (gameRequestRef.current === request) {
        gameRequestRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function refreshGame() {
      try {
        await loadGame();
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong loading your game."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    function handleGameUpdate() {
      void refreshGame();
    }

    window.addEventListener(
      "game-data-updated",
      handleGameUpdate
    );

    void refreshGame();

    return () => {
      mounted = false;

      window.removeEventListener(
        "game-data-updated",
        handleGameUpdate
      );
    };
  }, [loadGame]);

  const hotspots = [
    {
      id: "cooking",
      label: "Cooking Station",
      position: "top-1/2 left-1/2",
      icon: "🍲",
    },
    {
      id: "recipes",
      label: "Recipe Book",
      position: "top-1/4 left-1/4",
      icon: "📖",
    },
    {
      id: "quests",
      label: "Quest Board",
      position: "top-1/4 right-1/4",
      icon: "📜",
    },
    {
      id: "inventory",
      label: "Ingredients",
      position: "bottom-1/4 right-1/4",
      icon: "🌿",
    },
  ] as const;

  async function handleCraft(
    recipeId: string
  ): Promise<CraftResult> {
    try {
      const response = await fetch("/api/game", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recipeId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Couldn't craft that recipe."
        );
      }

      await loadGame();

      return result as CraftResult;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Couldn't craft that recipe.";

      setError(message);
      throw err;
    }
  }

  if (loading) {
    return (
      <main className="flex h-screen h-[100dvh] items-center justify-center bg-[#100b16] text-amber-100">
        Loading your magical kitchen...
      </main>
    );
  }

  if (!gameData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#100b16] p-6 text-red-300">
        <div>
          {error || "Couldn't load your saved game."}

          <button
            type="button"
            onClick={() => {
              setLoading(true);

              void loadGame()
                .catch((err) => {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Couldn't reload your game."
                  );
                })
                .finally(() => setLoading(false));
            }}
            className="ml-3 rounded-lg border border-red-300/30 px-3 py-2"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-screen h-[100dvh] min-h-[560px] w-full overflow-hidden bg-[#100b16] text-amber-50">

      {/* ERROR MESSAGE */}
      {error && (
        <div className="absolute right-6 top-24 z-40 max-w-sm rounded-xl border border-red-400/30 bg-red-950/90 px-4 py-3 text-sm text-red-100">
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-3 font-bold"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* PLAYER HUD */}
      <header className="absolute left-0 right-0 top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-8 sm:py-7">
        <h1 className="text-2xl font-bold text-amber-100 drop-shadow-lg">
          {gameData.displayName}&apos;s Kitchen
        </h1>

        <div className="rounded-full border border-amber-300/30 bg-purple-950/85 px-5 py-3 text-sm text-amber-100 shadow-xl backdrop-blur-md">
          Level {gameData.progress.level} ·{" "}
          {gameData.progress.xp} XP ·{" "}
          {gameData.progress.coins} coins
        </div>
      </header>

      {/* FULL-SCREEN KITCHEN BACKGROUND */}
      <section
        className="absolute inset-0 overflow-hidden bg-[#25162b] bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(25, 12, 30, 0.08), rgba(25, 12, 30, 0.18)), url('/assets/kitchen/kitchen-bg.png')",
        }}
      >
        {/* INTERACTIVE HOTSPOTS */}
        {hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            onClick={() => setActivePanel(hotspot.id)}
            className={`absolute ${hotspot.position} z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-amber-300/70 bg-purple-950/90 px-5 py-4 text-sm font-semibold text-amber-100 shadow-xl backdrop-blur-md transition duration-200 hover:scale-105 hover:border-amber-200 hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-amber-300`}
          >
            <span>{hotspot.icon}</span>
            {hotspot.label}
          </button>
        ))}
      </section>

      {/* COOKING PANEL */}
      {activePanel === "cooking" && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl border border-amber-300/30 bg-purple-950 p-6 text-amber-50 shadow-2xl">
            <button
              type="button"
              onClick={() => setActivePanel(null)}
              className="mb-4 rounded-lg border border-amber-300/30 bg-purple-900 px-4 py-2 text-amber-100 hover:bg-purple-800"
            >
              ✕ Close
            </button>

            <CookingStation
              onClose={() => setActivePanel(null)}
              inventory={gameData.inventory}
              xp={gameData.progress.xp}
              coins={gameData.progress.coins}
              unlockedRecipes={gameData.unlockedRecipes}
              completedTasks={gameData.progress.tasks_completed}
              onCraft={handleCraft}
            />
          </div>
        </div>
      )}

      {/* OTHER PANELS */}
      {activePanel && activePanel !== "cooking" && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-amber-300/30 bg-purple-950 p-6 text-amber-50 shadow-2xl">

            <button
              type="button"
              onClick={() => setActivePanel(null)}
              className="mb-5 rounded-lg border border-amber-300/30 bg-purple-900 px-4 py-2 text-amber-100 hover:bg-purple-800"
            >
              ✕ Close
            </button>

            {/* RECIPE BOOK */}
            {activePanel === "recipes" && (
              <div>
                <h2 className="mb-3 font-serif text-2xl text-amber-100">
                  Recipe Book 📖
                </h2>

                <p className="text-white/70">
                  {gameData.unlockedRecipes.length} recipes unlocked.
                </p>
              </div>
            )}

            {/* QUEST BOARD */}
            {activePanel === "quests" && (
              <QuestBoard />
            )}

            {/* INVENTORY */}
            {activePanel === "inventory" && (
              <div>
                <h2 className="mb-3 font-serif text-2xl text-amber-100">
                  Ingredients 🌿
                </h2>

                <ul className="space-y-2">
                  {Object.entries(gameData.inventory).map(
                    ([item, count]) => (
                      <li
                        key={item}
                        className="flex justify-between rounded-lg border border-amber-300/10 bg-purple-900/60 p-3"
                      >
                        <span className="capitalize">
                          {item.replaceAll("-", " ")}
                        </span>

                        <span className="text-amber-300">
                          × {count}
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
