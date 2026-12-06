"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUpIcon, StopIcon } from "@/components/icons";

type Props = {
  busy: boolean;
  autoFocus: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
};

export function Composer({ busy, autoFocus, onSend, onStop }: Props) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  // Grow with the text, up to about four lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [text]);

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    onSend(value);
    setText("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form onSubmit={submit} className="border-t border-line bg-white p-3">
      <div className="flex items-end gap-2 rounded-3xl border border-line bg-white py-1.5 pr-1.5 pl-4 focus-within:border-ink-2">
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <textarea
          id="chat-input"
          ref={ref}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask about jumps, prices or dates"
          className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-2 text-[15px] leading-5 text-ink placeholder:text-muted-2 focus:outline-none"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop the reply"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-mist"
          >
            <StopIcon size={16} />
          </button>
        ) : (
          <button
            type="submit"
            aria-label="Send"
            disabled={!text.trim()}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-black disabled:bg-line disabled:text-muted-2"
          >
            <ArrowUpIcon size={17} />
          </button>
        )}
      </div>
    </form>
  );
}
