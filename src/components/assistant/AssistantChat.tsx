
"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { mochiModel } from "@/lib/firebase";

type Message = {
  role: "user" | "model";
  text: string;
};

export default function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Nyaa! Welcome back! 🐈 I'm Mochi, your magical productivity companion. What shall we work on today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const chatRef = useRef<ReturnType<typeof mochiModel.startChat> | null>(
    null
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const prompt = input.trim();

    if (!prompt || loading) return;

    setInput("");
    setError("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", text: prompt },
    ]);

    try {
      if (!chatRef.current) {
        chatRef.current = mochiModel.startChat();
      }

      const result = await chatRef.current.sendMessage(prompt);
      const reply = result.response.text();

      if (!reply) {
        throw new Error("Mochi couldn't generate a response. Try again!");
      }

      setMessages((previous) => [
        ...previous,
        { role: "model", text: reply },
      ]);
    } catch (err) {
      console.error("Mochi chat error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting Mochi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">

      {/* Conversation */}
      <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[90%] whitespace-pre-wrap rounded-xl p-3 text-sm leading-relaxed ${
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
            Mochi is thinking... ✨
          </div>
        )}

      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-400/20 bg-red-950/40 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2">

        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Talk to Mochi..."
          disabled={loading}
          maxLength={2000}
          className="min-w-0 flex-1 rounded-xl border border-amber-300/30 bg-purple-950/70 px-4 py-3 text-sm text-amber-50 outline-none placeholder:text-white/35 focus:border-amber-300/70 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="rounded-xl bg-purple-700 px-5 text-amber-100 transition hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "..." : "✦"}
        </button>

      </form>
    </div>
  );
}
