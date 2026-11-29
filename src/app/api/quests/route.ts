
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

function getQuestPeriodKeys() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = Number(getPart("year"));
  const month = Number(getPart("month"));
  const day = Number(getPart("day"));

  const dateKey = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

  // Calculate Monday of the current week using the IST calendar date.
  const currentDate = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = currentDate.getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  currentDate.setUTCDate(currentDate.getUTCDate() - daysSinceMonday);

  const weekKey = [
    currentDate.getUTCFullYear(),
    String(currentDate.getUTCMonth() + 1).padStart(2, "0"),
    String(currentDate.getUTCDate()).padStart(2, "0"),
  ].join("-");

  return {
    dailyKey: `daily:${dateKey}`,
    weeklyKey: `weekly:${weekKey}`,
  };
}

// GET: Load the player's current quests.
export async function GET() {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  // Assign any missing quests.
  const { error: assignError } = await supabase.rpc(
    "ensure_player_quests"
  );

  if (assignError) {
    console.error("Quest assignment error:", assignError);

    return NextResponse.json(
      { error: assignError.message },
      { status: 500 }
    );
  }

  const { dailyKey, weeklyKey } = getQuestPeriodKeys();

  const { data, error } = await supabase
    .from("player_quests")
    .select(`
      id,
      quest_key,
      title,
      description,
      quest_type,
      event_key,
      progress,
      target,
      reward_xp,
      reward_coins,
      period_key,
      expires_at,
      completed_at,
      claimed_at,
      created_at
    `)
    .eq("user_id", user.id)
    .in("period_key", [
      dailyKey,
      weeklyKey,
      "forever",
    ])
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Quest loading error:", error);

    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    quests: data ?? [],
  });
}

// POST: Claim a completed quest's rewards.
export async function POST(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (
      typeof body.playerQuestId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        body.playerQuestId
      )
    ) {
      return NextResponse.json(
        { error: "Invalid quest ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc(
      "claim_quest_reward",
      {
        p_player_quest_id: body.playerQuestId,
      }
    );

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Quest claim error:", error);

    return NextResponse.json(
      { error: "Unable to claim quest reward." },
      { status: 400 }
    );
  }
}
