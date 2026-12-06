"use client";

import { useState } from "react";
import { ThumbDownIcon, ThumbUpIcon } from "@/components/icons";

// Thumbs up or down under an answer. Thumbs down sends the question to the
// team's "Needs an answer" list in /admin.
export function Feedback({ question, answer }: { question: string; answer: string }) {
  const [sent, setSent] = useState<"up" | "down" | null>(null);

  async function rate(rating: "up" | "down") {
    if (sent) return;
    setSent(rating);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, question, answer: answer.slice(0, 4000) }),
      });
    } catch {
      // Feedback is optional; a failed send is not shown as an error.
    }
  }

  const btn =
    "inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-ink-2 hover:text-ink disabled:cursor-default";
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Was this helpful?">
      {sent ? (
        <p className="text-[12.5px] text-muted">
          {sent === "up" ? "Thanks for the feedback." : "Thanks. The team will look at this question."}
        </p>
      ) : (
        <>
          <button type="button" className={btn} aria-label="Helpful" onClick={() => rate("up")}>
            <ThumbUpIcon size={14} />
          </button>
          <button type="button" className={btn} aria-label="Not helpful" onClick={() => rate("down")}>
            <ThumbDownIcon size={14} />
          </button>
        </>
      )}
    </div>
  );
}
