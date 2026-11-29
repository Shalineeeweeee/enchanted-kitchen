
"use client";

import { Recipe } from "@/data/recipes";

type Props = {
  recipes: Recipe[];
  selectedRecipe: string;
  onSelect: (id: string) => void;
  unlockedRecipes: string[];
  completedTasks: number;
};

const unlockRequirements: Record<string, number> = {
  "stardrop-potion": 0,
  "moonberry-tart": 3,
  "herb-soup": 6,
  "sunhoney-pudding": 10,
};

export default function RecipeBook({
  recipes,
  selectedRecipe,
  onSelect,
  unlockedRecipes,
  completedTasks,
}: Props) {
  const unlockedCount = recipes.filter((recipe) =>
    unlockedRecipes.includes(recipe.id)
  ).length;

  return (
    <section className="rounded-2xl border-2 border-amber-700/70 bg-[#40252f]/95 p-4 shadow-[0_0_25px_rgba(0,0,0,0.35)]">
      <h2 className="mb-4 border-b border-amber-300/30 pb-3 text-center font-serif text-xl font-bold text-amber-100">
        📖 Recipe Book
      </h2>

      <div className="mb-4 rounded-xl border border-amber-300/20 bg-black/20 p-3">
        <p className="text-center text-xs text-amber-200/70">
          Recipes discovered
        </p>

        <p className="mt-1 text-center font-serif text-lg font-bold text-amber-100">
          {unlockedCount} / {recipes.length}
        </p>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/40">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-400 to-amber-300 transition-all"
            style={{
              width: `${recipes.length ? (unlockedCount / recipes.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {recipes.map((recipe) => {
          const unlocked = unlockedRecipes.includes(recipe.id);
          const active = selectedRecipe === recipe.id;
          const requiredTasks = unlockRequirements[recipe.id] ?? 0;
          const remainingTasks = Math.max(
            0,
            requiredTasks - completedTasks
          );

          return (
            <button
              key={recipe.id}
              onClick={() => unlocked && onSelect(recipe.id)}
              disabled={!unlocked}
              className={`w-full rounded-xl border p-3 text-left transition-all duration-300 ${
                !unlocked
                  ? "cursor-not-allowed border-white/10 bg-black/30 opacity-65"
                  : active
                    ? "border-amber-300 bg-gradient-to-r from-amber-500/30 to-purple-500/30 shadow-[0_0_18px_rgba(255,190,80,0.25)]"
                    : "border-amber-800/60 bg-black/15 hover:border-amber-400/70 hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-3xl ${!unlocked ? "grayscale" : ""}`}>
                  {unlocked ? recipe.emoji : "🔒"}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-serif font-bold text-amber-50">
                    {unlocked ? recipe.name : "Unknown Recipe"}
                  </p>

                  {unlocked ? (
                    <>
                      <p className="mt-1 text-xs text-amber-300">
                        {"★".repeat(recipe.difficulty)}
                        <span className="text-white/25">
                          {"★".repeat(5 - recipe.difficulty)}
                        </span>
                      </p>

                      <p className="mt-1 text-[10px] text-green-300">
                        ✓ Unlocked
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-xs text-amber-200/70">
                        Complete {requiredTasks} tasks to unlock
                      </p>

                      <p className="mt-1 text-[10px] text-white/45">
                        {remainingTasks} more{" "}
                        {remainingTasks === 1 ? "task" : "tasks"} needed
                      </p>
                    </>
                  )}
                </div>

                {unlocked && (
                  <span className="text-amber-300">
                    {active ? "✦" : "›"}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
