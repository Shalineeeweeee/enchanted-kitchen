
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Load the player's saved game.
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

  // Create starting inventory and recipes if they don't exist.
  const { error: initialiseError } = await supabase.rpc(
    "initialize_game_data"
  );

  if (initialiseError) {
    return NextResponse.json(
      { error: initialiseError.message },
      { status: 500 }
    );
  }

  // Fetch all player data.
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
      .select("level, xp, coins")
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


// POST: Craft a recipe and save the rewards.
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

    // The database validates ingredients and awards rewards.
    const { data, error } = await supabase.rpc("brew_recipe", {
      p_recipe_key: recipeId,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    // Fetch the latest saved player progress.
    const { data: progress, error: progressError } = await supabase
      .from("player_progress")
      .select("xp, level, coins")
      .eq("user_id", user.id)
      .single();

    if (progressError) {
      return NextResponse.json(
        { error: progressError.message },
        { status: 500 }
      );
    }

    // Return the updated game data to the frontend.
    return NextResponse.json({
      ...data,
      total_xp: progress.xp,
      total_coins: progress.coins,
      level: progress.level,
    });

  } catch (error) {
    console.error("Crafting error:", error);

    return NextResponse.json(
      { error: "Something went wrong while crafting." },
      { status: 500 }
    );
  }
}
