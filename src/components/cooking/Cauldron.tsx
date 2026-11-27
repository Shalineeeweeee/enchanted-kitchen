
"use client";

import { ingredients } from "@/data/ingredients";

type Props = {
  selectedIngredients: string[];
  onAdd: (id: string) => void;
  onRemove: (index: number) => void;
  brewing: boolean;
  result: string;
};

export default function Cauldron({
  selectedIngredients,
  onAdd,
  onRemove,
  brewing,
  result,
}: Props) {
  return (
    <section
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const id = event.dataTransfer.getData("ingredientId");
        if (id) onAdd(id);
      }}
      className="flex h-full min-h-0 flex-col items-center justify-evenly overflow-hidden rounded-2xl border-2 border-amber-500/50 bg-gradient-to-b from-[#4a283d]/95 to-[#241a2d]/95 px-3 py-2 shadow-[inset_0_0_35px_rgba(180,100,255,0.12),0_0_25px_rgba(0,0,0,0.3)] sm:px-5"
    >
      {/* TITLE */}
      <p className="shrink-0 text-center font-serif text-lg font-bold text-amber-100 sm:text-xl">
        The Enchanted Cauldron
      </p>

      {/* ORIGINAL CAULDRON */}
      <div
        className={`relative flex h-[112px] w-[158px] shrink-0 items-center justify-center rounded-b-[48%] rounded-t-[35%] border-[4px] border-amber-700 bg-gradient-to-b from-purple-700 via-purple-950 to-[#170e22] shadow-[0_12px_30px_rgba(0,0,0,0.5),inset_0_0_25px_rgba(200,100,255,0.5)] sm:h-[132px] sm:w-[190px] ${
          brewing ? "animate-pulse" : ""
        }`}
      >
        <div className="absolute -top-2 h-5 w-full rounded-full border-4 border-amber-500 bg-purple-500/80 shadow-[0_0_25px_rgba(200,120,255,0.8)]" />

        <span className="text-4xl drop-shadow-[0_0_15px_rgba(220,150,255,1)] sm:text-5xl">
          {brewing ? "✨" : "🌙"}
        </span>

        <div className="absolute -bottom-2 left-8 right-8 h-3 rounded-full bg-orange-500/70 blur-md" />
      </div>

      {/* STATUS */}
      <p className="shrink-0 text-center text-xs text-amber-100/70 sm:text-sm">
        {selectedIngredients.length === 0
          ? "Add ingredients to begin brewing"
          : `${selectedIngredients.length} ingredient(s) added`}
      </p>

      {/* INGREDIENT SLOTS */}
      <div className="grid w-full shrink-0 grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, index) => {
          const id = selectedIngredients[index];
          const ingredient = ingredients.find((item) => item.id === id);

          return (
            <div
              key={index}
              className="relative flex h-[58px] min-w-0 items-center justify-center rounded-xl border border-dashed border-amber-400/60 bg-black/20 p-1 sm:h-[64px]"
            >
              {ingredient ? (
                <>
                  <button
                    onClick={() => onRemove(index)}
                    disabled={brewing}
                    className="absolute right-1 top-0 z-10 text-xs text-amber-200 hover:text-red-300"
                    aria-label={`Remove ${ingredient.name}`}
                  >
                    ×
                  </button>

                  <span className="truncate text-center text-[10px] text-amber-100 sm:text-xs">
                    {ingredient.emoji}
                    <span className="block truncate">
                      {ingredient.name}
                    </span>
                  </span>
                </>
              ) : (
                <span className="text-xl text-amber-200/50">+</span>
              )}
            </div>
          );
        })}
      </div>

      {/* BREWING RESULT */}
      {result && (
        <p className="max-w-full shrink-0 truncate text-center text-xs font-semibold text-amber-200 sm:text-sm">
          {result}
        </p>
      )}
    </section>
  );
}
