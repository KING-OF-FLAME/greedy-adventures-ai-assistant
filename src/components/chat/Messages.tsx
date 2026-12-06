"use client";

import type { UIMessage } from "ai";
import { Fragment } from "react";

// Text parts only for now; Phase 5 adds the cards for tool results.
export function Messages({ messages }: { messages: UIMessage[] }) {
  return (
    <>
      {messages.map((m) => (
        <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
          {m.role === "user" ? (
            <p className="max-w-[85%] rounded-[18px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug whitespace-pre-wrap text-white">
              {textOf(m)}
            </p>
          ) : (
            <div className="max-w-[92%] space-y-3 text-[15px] leading-relaxed text-ink">
              {m.parts.map((part, i) =>
                part.type === "text" && part.text ? (
                  <p key={i} className="whitespace-pre-wrap">
                    {part.text}
                  </p>
                ) : (
                  <Fragment key={i} />
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

function textOf(m: UIMessage) {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

export function Typing() {
  return (
    <div className="flex items-center gap-1 py-2" role="status" aria-label="Writing a reply">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-dot rounded-full bg-muted"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
