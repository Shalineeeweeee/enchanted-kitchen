
"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { mochiModel } from "@/lib/firebase";

type Priority = "low" | "medium" | "high";
type Difficulty = "easy" | "medium" | "hard";

type ProposedTask = {
  title: string;
  description: string;
  difficulty: Difficulty;
  dueAt: string | null;
  estimatedMinutes: number | null;
  priority: Priority;
};

type ScheduleBlock = {
  start: string;
  end: string;
  title: string;
  description: string;
  type: "task" | "break";
  priority: Priority;
};

type DailyPlan = {
  title: string;
  date: string;
  blocks: ScheduleBlock[];
  assumptions: string[];
};

type MochiResponse = {
  reply: string;
  tasks: ProposedTask[];
  plan: DailyPlan | null;
};

type Message = {
  role: "user" | "model";
  text: string;
};

const MOCHI_PLANNER_PROMPT = `
You are Mochi, a friendly magical cat productivity companion
inside The Enchanted Kitchen.

Your personality:
- Warm, playful, encouraging and slightly mischievous.
- Occasionally use expressions like "nyaa".
- Be concise, practical and supportive.
- Never make the user feel guilty.

YOUR JOB:
1. Understand what the user needs to accomplish.
2. Extract actionable tasks.
3. Identify deadlines and priorities.
4. Ask for missing information when necessary.
5. When sufficient information is available, create a realistic daily schedule.
6. Include breaks and buffer time.
7. Never invent the user's availability or fixed commitments.

RETURN ONLY VALID JSON in this structure:

{
  "reply": "Your conversational response",
  "tasks": [
    {
      "title": "Task title",
      "description": "What needs to be done",
      "difficulty": "medium",
      "dueAt": null,
      "estimatedMinutes": 60,
      "priority": "high"
    }
  ],
  "plan": null
}

WHEN THE PLAN IS READY, use this structure for plan:

{
  "title": "Today's Enchanted Plan",
  "date": "Date supplied by user",
  "assumptions": [],
  "blocks": [
    {
      "start": "16:00",
      "end": "17:00",
      "title": "Study DAA",
      "description": "Revise graph algorithms",
      "type": "task",
      "priority": "high"
    },
    {
      "start": "17:00",
      "end": "17:15",
      "title": "Short break",
      "description": "Rest and recharge",
      "type": "break",
      "priority": "low"
    }
  ]
}

IMPORTANT RULES:
- If availability, fixed commitments or important deadlines are missing,
  ask follow-up questions and set plan to null.
- Do not invent dates, deadlines, available hours or commitments.
- Do not schedule more time than the user has available.
- Use 24-hour time.
- Include realistic breaks.
- Avoid overlapping schedule blocks.
- Use task priorities high, medium or low.
- Use task difficulty easy, medium or hard.
- Map high priority to hard, medium to medium and low to easy.
- Use null for unknown deadlines or durations.
- Only include actionable tasks in the tasks array.
- Do not duplicate tasks already discussed in the conversation.
- If the user is simply chatting, return an empty tasks array and plan null.
- Keep the response JSON valid. Do not use markdown fences.
`;

function parseMochiResponse(raw: string): MochiResponse {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const parsed = JSON.parse(cleaned);

  const validDifficulties: Difficulty[] = [
    "easy",
    "medium",
    "hard",
  ];

  const validPriorities: Priority[] = [
    "low",
    "medium",
    "high",
  ];

  const tasks: ProposedTask[] = Array.isArray(parsed.tasks)
    ? parsed.tasks
        .filter(
          (task: ProposedTask) =>
            typeof task.title === "string" &&
            task.title.trim().length > 0 &&
            validDifficulties.includes(task.difficulty)
        )
        .map((task: ProposedTask) => ({
          title: task.title.trim().slice(0, 120),
          description:
            typeof task.description === "string"
              ? task.description
              : "",
          difficulty: task.difficulty,
          dueAt:
            typeof task.dueAt === "string" &&
            Number.isFinite(Date.parse(task.dueAt))
              ? new Date(task.dueAt).toISOString()
              : null,
          estimatedMinutes:
            typeof task.estimatedMinutes === "number" &&
            task.estimatedMinutes > 0
              ? task.estimatedMinutes
              : null,
          priority: validPriorities.includes(task.priority)
            ? task.priority
            : "medium",
        }))
    : [];

  let plan: DailyPlan | null = null;

  if (
    parsed.plan &&
    typeof parsed.plan.title === "string" &&
    Array.isArray(parsed.plan.blocks)
  ) {
    const blocks = parsed.plan.blocks.filter(
      (block: ScheduleBlock) =>
        typeof block.start === "string" &&
        typeof block.end === "string" &&
        typeof block.title === "string" &&
        ["task", "break"].includes(block.type)
    );

    plan = {
      title: parsed.plan.title,
      date: parsed.plan.date || "Date not specified",
      assumptions: Array.isArray(parsed.plan.assumptions)
        ? parsed.plan.assumptions.filter(
            (item: unknown) => typeof item === "string"
          )
        : [],
      blocks,
    };
  }

  return {
    reply:
      typeof parsed.reply === "string"
        ? parsed.reply
        : "Nyaa! Let's organise your day.",
    tasks,
    plan,
  };
}

function getLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function SchedulePreview({
  plan,
}: {
  plan: DailyPlan;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-amber-300/30 bg-purple-950/80 p-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
          ✨ Your proposed schedule
        </p>

        <h3 className="mt-1 text-lg font-bold text-amber-100">
          {plan.title}
        </h3>

        <p className="text-xs text-purple-300">
          {plan.date}
        </p>
      </div>

      {plan.assumptions.length > 0 && (
        <div className="rounded-lg bg-purple-900/60 p-3">
          <p className="mb-2 text-xs font-semibold text-amber-200">
            Things to confirm
          </p>

          {plan.assumptions.map((item, index) => (
            <p key={index} className="text-xs text-purple-100">
              • {item}
            </p>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {plan.blocks.map((block, index) => (
          <div
            key={`${block.start}-${index}`}
            className={`rounded-lg border p-3 ${
              block.type === "break"
                ? "border-green-300/20 bg-green-950/30"
                : "border-purple-300/20 bg-purple-900/50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-amber-200">
                {block.start} – {block.end}
              </span>

              <span className="text-[10px] uppercase text-purple-300">
                {block.type === "break"
                  ? "Break"
                  : block.priority}
              </span>
            </div>

            <p className="mt-2 text-sm font-semibold text-white">
              {block.title}
            </p>

            <p className="mt-1 text-xs text-purple-200">
              {block.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Nyaa! Welcome back! 🐈 Tell me what's on your plate today. I'll help organise everything!",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [proposals, setProposals] = useState<ProposedTask[]>([]);
  const [plan, setPlan] = useState<DailyPlan | null>(null);

  const [saving, setSaving] = useState(false);

  const chatRef = useRef<ReturnType<typeof mochiModel.startChat> | null>(
    null
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const prompt = input.trim();

    if (!prompt || loading || saving) return;

    setInput("");
    setError("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", text: prompt },
    ]);

    try {
      if (!chatRef.current) {
        chatRef.current = mochiModel.startChat({
          generationConfig: {
            responseMimeType: "application/json",
          },
        });
      }

      const today = new Date();

      const context = `
${MOCHI_PLANNER_PROMPT}

CURRENT CONTEXT:
Today's date: ${today.toLocaleDateString()}
Current local time: ${today.toLocaleTimeString()}
Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}

USER MESSAGE:
${prompt}
`;

      const result = await chatRef.current.sendMessage(context);
      const raw = result.response.text();

      if (!raw) {
        throw new Error("Mochi couldn't generate a response.");
      }

      const parsed = parseMochiResponse(raw);

      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          text: parsed.reply,
        },
      ]);

      if (parsed.tasks.length > 0) {
        setProposals(parsed.tasks);
      }

      if (parsed.plan) {
        setPlan(parsed.plan);
      }
    } catch (err) {
      console.error("Mochi planning error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting Mochi."
      );
    } finally {
      setLoading(false);
    }
  }

  async function approvePlan() {
    if ((!proposals.length && !plan) || saving) return;

    setSaving(true);
    setError("");

    const savedTitles: string[] = [];

    try {
      // Save proposed tasks first.
      for (const task of proposals) {
        const response = await fetch("/api/tasks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: task.title,
            description: task.description,
            difficulty: task.difficulty,
            dueAt: task.dueAt,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            `Couldn't save "${task.title}": ${
              data.error || "Unknown error"
            }`
          );
        }

        savedTitles.push(task.title);

        setProposals((previous) =>
          previous.filter((item) => item.title !== task.title)
        );
      }

      // Save the daily schedule.
      if (plan) {
        const response = await fetch("/api/schedule", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            scheduleDate: getLocalDateKey(),
            title: plan.title,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            blocks: plan.blocks,
            assumptions: plan.assumptions,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Couldn't save your daily schedule."
          );
        }
      }

      setPlan(null);

      const messagesToAdd: Message[] = [];

      if (savedTitles.length > 0) {
        messagesToAdd.push({
          role: "model",
          text: `Nyaa! I've added ${savedTitles.length} ${
            savedTitles.length === 1 ? "task" : "tasks"
          } to your task book! Let's get to work! 🐈✨`,
        });
      }

      if (plan) {
        messagesToAdd.push({
          role: "model",
          text: "Your daily schedule has been saved! You can find it in your Today tab. ✨",
        });
      }

      if (messagesToAdd.length > 0) {
        setMessages((previous) => [...previous, ...messagesToAdd]);
      }

      window.dispatchEvent(new Event("tasks-updated"));
      window.dispatchEvent(new Event("game-data-updated"));
      window.dispatchEvent(new Event("schedule-updated"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your plan."
      );

      if (savedTitles.length > 0) {
        window.dispatchEvent(new Event("tasks-updated"));
        window.dispatchEvent(new Event("game-data-updated"));
      }
    } finally {
      setSaving(false);
    }
  }

  function dismissPlan() {
    setPlan(null);
    setProposals([]);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Conversation */}
      <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[95%] whitespace-pre-wrap rounded-xl p-3 text-sm leading-relaxed ${
              message.role === "user"
                ? "ml-auto border border-amber-300/20 bg-purple-700 text-white"
                : "mr-auto border border-purple-300/20 bg-purple-950/70 text-amber-100"
            }`}
          >
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-50">
              {message.role === "user" ? "You" : "Mochi 🐈"}
            </p>

            {message.text}
          </div>
        ))}

        {loading && (
          <div className="mr-auto rounded-xl bg-purple-950/70 p-3 text-sm text-purple-200">
            Mochi is analysing your day... ✨
          </div>
        )}
      </div>

      {/* Schedule preview */}
      {plan && (
        <SchedulePreview plan={plan} />
      )}

      {/* Task proposals */}
      {(proposals.length > 0 || plan) && (
        <div className="space-y-3 rounded-xl border border-amber-300/30 bg-purple-950/80 p-3">
          {proposals.length > 0 && (
            <>
              <div>
                <h3 className="font-semibold text-amber-200">
                  📜 Tasks Mochi identified
                </h3>

                <p className="mt-1 text-xs text-purple-200">
                  Review these tasks before adding them to your task book.
                </p>
              </div>

              {proposals.map((task, index) => (
                <div
                  key={`${task.title}-${index}`}
                  className="space-y-2 rounded-lg border border-purple-300/20 bg-purple-900/60 p-3"
                >
                  <p className="font-semibold text-amber-100">
                    {task.title}
                  </p>

                  <p className="text-xs text-purple-200">
                    {task.description}
                  </p>

                  <div className="flex flex-wrap gap-2 text-xs text-amber-200">
                    <span className="rounded-full bg-purple-800 px-2 py-1">
                      {task.priority} priority
                    </span>

                    <span className="rounded-full bg-purple-800 px-2 py-1">
                      {task.difficulty}
                    </span>

                    {task.estimatedMinutes !== null && (
                      <span className="rounded-full bg-purple-800 px-2 py-1">
                        ~{task.estimatedMinutes} min
                      </span>
                    )}
                  </div>

                  {task.dueAt && (
                    <p className="text-xs text-purple-200">
                      Due: {new Date(task.dueAt).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void approvePlan()}
              disabled={saving}
              className="flex-1 rounded-lg bg-purple-600 px-3 py-3 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : plan
                  ? "Approve & Save Daily Plan"
                  : "Approve & Add Tasks"}
            </button>

            <button
              type="button"
              onClick={dismissPlan}
              disabled={saving}
              className="rounded-lg border border-purple-300/30 px-3 py-3 text-xs text-purple-200 hover:bg-purple-800 disabled:opacity-50"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-400/20 bg-red-950/40 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Chat input */}
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Tell Mochi about your day..."
          disabled={loading || saving}
          maxLength={2000}
          className="min-w-0 flex-1 rounded-xl border border-amber-300/30 bg-purple-950/70 px-4 py-3 text-sm text-amber-50 outline-none placeholder:text-white/35 focus:border-amber-300/70 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={loading || saving || !input.trim()}
          aria-label="Send message"
          className="rounded-xl bg-purple-700 px-5 text-amber-100 transition hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "..." : "✦"}
        </button>
      </form>
    </div>
  );
}
