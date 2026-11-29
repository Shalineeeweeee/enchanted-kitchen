
"use client";

import { useState } from "react";
import { recipes } from "@/data/recipes";
import RecipeBook from "./RecipeBook";
import IngredientShelf from "./IngredientShelf";
import Cauldron from "./Cauldron";
import RecipeDetails from "./RecipeDetails";

type CraftResult = {
  total_xp: number;
  total_coins: number;
  level: number;
  inventory: Record<string, number>;
  unlockedRecipes: string[];
};

type Props = {
  onClose: () => void;
  inventory: Record<string, number>;
  xp: number;
  coins: number;
  unlockedRecipes: string[];
  completedTasks: number;
  onCraft: (recipeId: string) => Promise<CraftResult>;
};

export default function CookingStation({
  onClose,
  inventory,
  xp,
  coins,
  unlockedRecipes,
  completedTasks,
  onCraft,
}: Props) {
  const [selectedRecipeId, setSelectedRecipeId] = useState(
    recipes[0].id
  );
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [brewing, setBrewing] = useState(false);
  const [result, setResult] = useState("");

  const selectedRecipe =
    recipes.find((recipe) => recipe.id === selectedRecipeId) ?? recipes[0];

  const totalIngredients = Object.values(inventory).reduce(
    (sum, quantity) => sum + quantity,
    0
  );

  function addIngredient(id: string) {
    if (brewing || selectedIngredients.length >= 3) return;

    const alreadySelected = selectedIngredients.filter(
      (item) => item === id
    ).length;

    if (alreadySelected >= (inventory[id] ?? 0)) {
      setResult("You don't have any more of that ingredient!");
      return;
    }

    setSelectedIngredients((current) => [...current, id]);
    setResult("");
  }

  function removeIngredient(index: number) {
    if (brewing) return;

    setSelectedIngredients((current) =>
      current.filter((_, i) => i !== index)
    );

    setResult("");
  }

  function selectRecipe(id: string) {
    if (brewing || !unlockedRecipes.includes(id)) return;

    setSelectedRecipeId(id);
    setSelectedIngredients([]);
    setResult("");
  }

  async function brew() {
    if (brewing) return;

    if (!unlockedRecipes.includes(selectedRecipe.id)) {
      setResult("You haven't unlocked this recipe yet!");
      return;
    }

    const required: Record<string, number> = {};
    const selected: Record<string, number> = {};

    selectedRecipe.ingredients.forEach((item) => {
      required[item.id] = item.quantity;
    });

    selectedIngredients.forEach((id) => {
      selected[id] = (selected[id] ?? 0) + 1;
    });

    const correct =
      selectedIngredients.length ===
        selectedRecipe.ingredients.reduce(
          (sum, item) => sum + item.quantity,
          0
        ) &&
      Object.keys(required).every(
        (id) => required[id] === selected[id]
      );

    if (!correct) {
      setResult("That combination didn't work. Try again!");
      return;
    }

    setBrewing(true);
    setResult("The cauldron is bubbling... ✨");

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 1800));

      await onCraft(selectedRecipe.id);

      setSelectedIngredients([]);
      setResult(`${selectedRecipe.name} crafted successfully! ✨`);
    } catch (error) {
      setResult(
        error instanceof Error
          ? error.message
          : "Something went wrong while crafting."
      );
    } finally {
      setBrewing(false);
    }
  }

  return (
    <main
      className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#21141e] text-amber-50"
      style={{
        backgroundImage:
          "linear-gradient(rgba(35,18,28,0.48),rgba(35,18,28,0.75)),url('/assets/kitchen/kitchen-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* HEADER */}
      <header className="relative z-30 flex shrink-0 items-center justify-between gap-3 border-b border-amber-400/30 bg-[#291923]/95 px-4 py-3 shadow-lg backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="rounded-full border border-amber-300/60 bg-purple-950/60 px-3 py-2 text-amber-100 transition hover:bg-purple-800"
          >
            ← Back
          </button>

          <div>
            <h1 className="font-serif text-lg font-bold text-amber-100 sm:text-2xl">
              The Enchanted Kitchen ✨
            </h1>
            <p className="text-xs text-amber-200/70">
              Cooking Station · Apprentice Cook
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 text-xs font-semibold text-amber-100 sm:gap-5 sm:text-sm">
          <span>⭐ {xp} XP</span>
          <span>🪙 {coins} Coins</span>
          <span>🌿 {totalIngredients} Ingredients</span>
        </div>
      </header>

      {/* THREE-COLUMN LAYOUT */}
      <div className="mx-auto grid w-full max-w-[1800px] flex-1 min-h-0 grid-cols-1 gap-3 overflow-y-auto p-3 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.6fr)_minmax(0,0.95fr)] lg:gap-4 lg:overflow-hidden lg:p-5">

        {/* LEFT: RECIPE BOOK */}
        <div className="min-h-0 min-w-0 lg:overflow-y-auto">
          <RecipeBook
            recipes={recipes}
            selectedRecipe={selectedRecipeId}
            onSelect={selectRecipe}
            unlockedRecipes={unlockedRecipes}
            completedTasks={completedTasks}
          />
        </div>

        {/* CENTRE: COOKING AREA */}
        <div className="grid min-h-[680px] min-w-0 grid-rows-[minmax(0,1.45fr)_minmax(0,0.85fr)_54px] gap-3 lg:min-h-0">

          <div className="min-h-0 min-w-0">
            <Cauldron
              selectedIngredients={selectedIngredients}
              onAdd={addIngredient}
              onRemove={removeIngredient}
              brewing={brewing}
              result={result}
            />
          </div>

          <div className="min-h-0 min-w-0 overflow-y-auto overflow-x-hidden">
            <IngredientShelf
              inventory={inventory}
              onAdd={addIngredient}
            />
          </div>

          <button
            onClick={brew}
            disabled={
              brewing ||
              selectedIngredients.length === 0 ||
              !unlockedRecipes.includes(selectedRecipe.id)
            }
            className="flex h-full w-full items-center justify-center rounded-xl border-2 border-amber-400 bg-gradient-to-r from-purple-800 via-fuchsia-800 to-purple-800 px-4 font-serif text-lg font-bold text-amber-100 shadow-[0_0_20px_rgba(200,120,255,0.25)] transition hover:shadow-[0_0_30px_rgba(255,190,100,0.4)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {brewing ? "✨ Brewing..." : "✧ Brew Potion ✧"}
          </button>
        </div>

        {/* RIGHT: RECIPE DETAILS */}
        <div className="min-h-0 min-w-0 lg:overflow-y-auto">
          <RecipeDetails
            recipe={selectedRecipe}
            inventory={inventory}
          />
        </div>
      </div>
    </main>
  );
}
