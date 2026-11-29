
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ScheduleBlock = {
  start: string;
  end: string;
  title: string;
  description: string;
  type: "task" | "break";
  priority?: "low" | "medium" | "high";
};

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

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

function isValidBlock(block: unknown): block is ScheduleBlock {
  if (!block || typeof block !== "object") return false;

  const item = block as Record<string, unknown>;

  return (
    typeof item.start === "string" &&
    typeof item.end === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    (item.type === "task" || item.type === "break") &&
    (item.priority === undefined ||
      ["low", "medium", "high"].includes(String(item.priority)))
  );
}

// GET /api/schedule?date=YYYY-MM-DD
export async function GET(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!isValidDate(date)) {
    return NextResponse.json(
      { error: "A valid schedule date is required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("daily_schedules")
    .select("*")
    .eq("user_id", user.id)
    .eq("schedule_date", date)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ schedule: data });
}

// POST /api/schedule
export async function POST(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const {
      scheduleDate,
      title,
      timezone,
      blocks,
      assumptions,
    } = body;

    if (!isValidDate(scheduleDate)) {
      return NextResponse.json(
        { error: "Invalid schedule date." },
        { status: 400 }
      );
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 120
    ) {
      return NextResponse.json(
        { error: "A valid schedule title is required." },
        { status: 400 }
      );
    }

    if (
      typeof timezone !== "string" ||
      timezone.length > 100
    ) {
      return NextResponse.json(
        { error: "A valid timezone is required." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(blocks) ||
      blocks.length > 100 ||
      !blocks.every(isValidBlock)
    ) {
      return NextResponse.json(
        { error: "Invalid schedule blocks." },
        { status: 400 }
      );
    }

    if (
      assumptions !== undefined &&
      (!Array.isArray(assumptions) ||
        assumptions.length > 50 ||
        !assumptions.every(
          (item: unknown) => typeof item === "string"
        ))
    ) {
      return NextResponse.json(
        { error: "Invalid schedule assumptions." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("daily_schedules")
      .upsert(
        {
          user_id: user.id,
          schedule_date: scheduleDate,
          title: title.trim(),
          timezone,
          blocks,
          assumptions: assumptions ?? [],
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,schedule_date",
        }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Daily schedule saved successfully!",
      schedule: data,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to save your daily schedule." },
      { status: 400 }
    );
  }
}

// DELETE /api/schedule?date=YYYY-MM-DD
export async function DELETE(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!isValidDate(date)) {
    return NextResponse.json(
      { error: "A valid schedule date is required." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("daily_schedules")
    .delete()
    .eq("user_id", user.id)
    .eq("schedule_date", date);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: "Schedule deleted successfully.",
  });
}
