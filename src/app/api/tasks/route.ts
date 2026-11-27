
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

// GET: Fetch the player's tasks.
export async function GET() {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ tasks: data });
}

// POST: Create a task.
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

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const difficulty = body.difficulty;

    if (title.length < 1 || title.length > 120) {
      return NextResponse.json(
        { error: "Task title must be between 1 and 120 characters." },
        { status: 400 }
      );
    }

    if (!["easy", "medium", "hard"].includes(difficulty)) {
      return NextResponse.json(
        { error: "Invalid task difficulty." },
        { status: 400 }
      );
    }

    let dueAt: string | null = null;

    if (body.dueAt !== undefined && body.dueAt !== null && body.dueAt !== "") {
      if (
        typeof body.dueAt !== "string" ||
        !Number.isFinite(Date.parse(body.dueAt))
      ) {
        return NextResponse.json(
          { error: "Invalid due date." },
          { status: 400 }
        );
      }

      dueAt = new Date(body.dueAt).toISOString();
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: user.id,
        title,
        description: description || null,
        difficulty,
        due_at: dueAt,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ task: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create task." },
      { status: 400 }
    );
  }
}

// PATCH: Complete a task and award its rewards.
export async function PATCH(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (typeof body.taskId !== "string") {
      return NextResponse.json(
        { error: "Invalid task ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("complete_task", {
      p_task_id: body.taskId,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Unable to complete task." },
      { status: 400 }
    );
  }
}

// DELETE: Delete one of the player's own tasks.
export async function DELETE(request: Request) {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (typeof body.taskId !== "string") {
      return NextResponse.json(
        { error: "Invalid task ID." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", body.taskId)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete task." },
      { status: 400 }
    );
  }
}