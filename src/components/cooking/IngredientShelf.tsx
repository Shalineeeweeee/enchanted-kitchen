
"use client";

import { ingredients } from "@/data/ingredients";

type Props = {
  inventory: Record<string, number>;
  onAdd: (id: string) => void;
};

export default function IngredientShelf({ inventory, onAdd }: Props) {
  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-[#39232e]/95 p-3 shadow-lg sm:p-4">
      <h3 className="mb-3 text-center font-serif text-lg font-bold text-amber-100">
        ✨ Your Ingredients
      </h3>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {ingredients.map((ingredient) => {
          const quantity = inventory[ingredient.id] ?? 0;

          return (
            <button
              key={ingredient.id}
              draggable={quantity > 0}
              onClick={() => onAdd(ingredient.id)}
              onDragStart={(event) => {
                event.dataTransfer.setData("ingredientId", ingredient.id);
                event.dataTransfer.effectAllowed = "copy";
              }}
              disabled={quantity <= 0}
              className="relative rounded-xl border border-amber-700/60 bg-gradient-to-b from-amber-100/10 to-purple-950/40 p-3 text-center transition hover:border-amber-300 hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              title={ingredient.description}
            >
              <span className="block text-3xl">{ingredient.emoji}</span>
              <span className="mt-1 block text-xs font-semibold text-amber-50">
                {ingredient.name}
              </span>
              <span className="mt-1 block text-xs text-amber-300">
                × {quantity}
              </span>
            </button>
          );
        })}
        </div>
      </div>

      <p className="mt-3 shrink-0 text-center text-xs text-amber-100/50">
        Drag an ingredient into the cauldron or tap to add it.
      </p>
    </section>
  );
}
