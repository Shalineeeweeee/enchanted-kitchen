
"use client";

import { useState } from "react";
import CookingStation from "@/components/cooking/CookingStation";

type Panel = "cooking" | "recipes" | "quests" | "inventory" | null;

export default function KitchenScene() {
  const [activePanel, setActivePanel] = useState<Panel>(null);

  const hotspots = [
    {
      id: "cooking",
      label: "Cooking Station",
      position: "bottom-1/2 left-1/2",
    },
    {
      id: "recipes",
      label: "Recipe Book",
      position: "top-1/4 left-1/4",
    },
    {
      id: "quests",
      label: "Quest Board",
      position: "top-1/4 right-1/4",
    },
    {
      id: "inventory",
      label: "Ingredients",
      position: "bottom-1/4 right-1/4",
    },
  ] as const;

  // Open the cooking station as its own screen
  if (activePanel === "cooking") {
    return (
      <CookingStation
        onClose={() => setActivePanel(null)}
      />
    );
  }

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#302b38] text-white">

      {/* Kitchen background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/kitchen/kitchen-bg.png')",
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/20" />

      {/* Game HUD */}
      <header className="absolute left-0 right-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-black/50 px-6 py-4 backdrop-blur-sm">
        <div>
          <h1 className="text-xl font-bold">
            The Enchanted Kitchen ✨
          </h1>
          <p className="text-sm text-white/70">
            Level 1 · Apprentice Cook
          </p>
        </div>

        <div className="flex gap-5 text-sm font-semibold">
          <span>⭐ 0 XP</span>
          <span>🪙 100 Coins</span>
          <span>🌿 0 Ingredients</span>
        </div>
      </header>

      {/* Interactive kitchen objects */}
      {hotspots.map((spot) => (
        <button
          key={spot.id}
          onClick={() => setActivePanel(spot.id)}
          className={`absolute ${spot.position} z-10 rounded-xl border border-white/50 bg-black/40 px-4 py-3 text-sm font-semibold shadow-lg backdrop-blur-sm transition hover:scale-105 hover:bg-amber-600/90`}
        >
          {spot.label}
        </button>
      ))}

      {/* Recipe, quest and inventory panels */}
      {activePanel && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <section className="w-full max-w-lg rounded-2xl border border-amber-200/40 bg-[#332b3d] p-7 shadow-2xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {activePanel === "recipes"
                  ? "Magical Recipe Book"
                  : activePanel === "quests"
                  ? "Quest Board"
                  : "Ingredient Inventory"}
              </h2>

              <button
                onClick={() => setActivePanel(null)}
                className="rounded-lg bg-white/10 px-3 py-2 hover:bg-white/20"
              >
                ✕
              </button>
            </div>

            <p className="text-white/70">
              This area will contain our {activePanel} gameplay.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}
