
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Load saved player data.
export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  const { error: initialiseError } = await supabase.rpc(
    "initialize_game_data"
  );

  if (initialiseError) {
    return NextResponse.json(
      { error: initialiseError.message },
      { status: 500 }
    );
  }

  const [
    profileResult,
    progressResult,
    inventoryResult,
    recipesResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .single(),

    supabase
      .from("player_progress")
      .select("level, xp, coins, tasks_completed")
      .eq("user_id", user.id)
      .single(),

    supabase
      .from("inventory")
      .select("ingredient_key, quantity")
      .eq("user_id", user.id),

    supabase
      .from("unlocked_recipes")
      .select("recipe_key")
      .eq("user_id", user.id),
  ]);

  const error =
    profileResult.error ||
    progressResult.error ||
    inventoryResult.error ||
    recipesResult.error;

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  const inventory = Object.fromEntries(
    (inventoryResult.data ?? []).map((item) => [
      item.ingredient_key,
      item.quantity,
    ])
  );

  return NextResponse.json({
    displayName: profileResult.data.display_name,
    progress: progressResult.data,
    inventory,
    unlockedRecipes: (recipesResult.data ?? []).map(
      (recipe) => recipe.recipe_key
    ),
  });
}

// POST: Craft a recipe and save rewards.
export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const recipeId = body.recipeId;

    if (typeof recipeId !== "string") {
      return NextResponse.json(
        { error: "Invalid recipe" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("brew_recipe", {
      p_recipe_key: recipeId,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    const { data: progress, error: progressError } = await supabase
      .from("player_progress")
      .select("xp, level, coins, tasks_completed")
      .eq("user_id", user.id)
      .single();

    if (progressError) {
      return NextResponse.json(
        { error: progressError.message },
        { status: 500 }
      );
    }

    const { data: inventory, error: inventoryError } = await supabase
      .from("inventory")
      .select("ingredient_key, quantity")
      .eq("user_id", user.id);

    if (inventoryError) {
      return NextResponse.json(
        { error: inventoryError.message },
        { status: 500 }
      );
    }

    const { data: unlocked, error: unlockedError } = await supabase
      .from("unlocked_recipes")
      .select("recipe_key")
      .eq("user_id", user.id);

    if (unlockedError) {
      return NextResponse.json(
        { error: unlockedError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ...data,
      total_xp: progress.xp,
      total_coins: progress.coins,
      level: progress.level,
      tasks_completed: progress.tasks_completed,
      inventory: Object.fromEntries(
        (inventory ?? []).map((item) => [
          item.ingredient_key,
          item.quantity,
        ])
      ),
      unlockedRecipes: (unlocked ?? []).map(
        (recipe) => recipe.recipe_key
      ),
    });
  } catch (error) {
    console.error("Crafting error:", error);

    return NextResponse.json(
      { error: "Something went wrong while crafting." },
      { status: 500 }
    );
  }
}
