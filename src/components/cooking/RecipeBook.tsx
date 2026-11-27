
"use client";

import { Recipe } from "@/data/recipes";

type Props = {
  recipes: Recipe[];
  selectedRecipe: string;
  onSelect: (id: string) => void;
};

export default function RecipeBook({
  recipes,
  selectedRecipe,
  onSelect,
}: Props) {
  return (
    <section className="rounded-2xl border-2 border-amber-700/70 bg-[#40252f]/95 p-4 shadow-[0_0_25px_rgba(0,0,0,0.35)]">
      <h2 className="mb-4 border-b border-amber-300/30 pb-3 text-center font-serif text-xl font-bold text-amber-100">
        📖 Recipe Book
      </h2>

      <div className="space-y-3">
        {recipes.map((recipe) => {
          const active = selectedRecipe === recipe.id;

          return (
            <button
              key={recipe.id}
              onClick={() => onSelect(recipe.id)}
              className={`w-full rounded-xl border p-3 text-left transition-all duration-300 ${
                active
                  ? "border-amber-300 bg-gradient-to-r from-amber-500/30 to-purple-500/30 shadow-[0_0_18px_rgba(255,190,80,0.25)]"
                  : "border-amber-800/60 bg-black/15 hover:border-amber-400/70 hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{recipe.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-serif font-bold text-amber-50">
                    {recipe.name}
                  </p>
                  <p className="mt-1 text-xs text-amber-300">
                    {"★".repeat(recipe.difficulty)}
                    <span className="text-white/25">
                      {"★".repeat(5 - recipe.difficulty)}
                    </span>
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
