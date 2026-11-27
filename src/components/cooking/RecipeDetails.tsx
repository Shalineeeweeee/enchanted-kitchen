
import { Recipe } from "@/data/recipes";
import { ingredients } from "@/data/ingredients";

type Props = {
  recipe: Recipe;
  inventory: Record<string, number>;
};

export default function RecipeDetails({ recipe, inventory }: Props) {
  return (
    <section className="rounded-2xl border-2 border-amber-600/70 bg-[#e9cda5] p-5 text-[#513126] shadow-[0_0_25px_rgba(0,0,0,0.35)]">
      <div className="text-center">
        <span className="text-6xl">{recipe.emoji}</span>
        <h2 className="mt-2 font-serif text-xl font-bold">
          {recipe.name}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#79543d]">
          {recipe.description}
        </p>
      </div>

      <div className="my-5 border-t border-b border-[#9b704b]/40 py-4">
        <h3 className="mb-3 text-center font-serif font-bold">
          Required Ingredients
        </h3>

        <div className="space-y-3">
          {recipe.ingredients.map((required) => {
            const ingredient = ingredients.find(
              (item) => item.id === required.id
            );

            const available = inventory[required.id] ?? 0;
            const enough = available >= required.quantity;

            return (
              <div
                key={required.id}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {ingredient?.emoji} {ingredient?.name}
                </span>
                <span className={enough ? "text-green-800" : "text-red-700"}>
                  {available}/{required.quantity}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <h3 className="mb-3 text-center font-serif font-bold">Rewards</h3>

      <div className="flex justify-around text-sm font-semibold">
        <span>⭐ +{recipe.xp} XP</span>
        <span>🪙 +{recipe.coins}</span>
      </div>
    </section>
  );
}
