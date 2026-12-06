"use client";

import { useCallback, useEffect, useRef } from "react";
import { ChatIcon, CloseIcon } from "@/components/icons";
import { useChatWidget } from "./ChatProvider";
import { Composer } from "./Composer";
import { Messages, Typing } from "./Messages";

const STARTERS = [
  "It's my first jump. Where should I go?",
  "What's included in the Pattaya packages?",
  "What happens if the weather is bad?",
];

// Message the embed script (public/embed.js) listens for to hide the iframe.
const EMBED_CLOSE = "ga-chat:close";

/**
 * The chat panel. On the homepage it has its own "Ask us" button. With
 * `embedded` it fills an iframe on another site, and closing asks the host
 * page's embed script to hide the frame.
 */
export function ChatWidget({ embedded = false }: { embedded?: boolean }) {
  const widget = useChatWidget();
  const { chat, open, ask } = widget;
  const isOpen = embedded || widget.isOpen;
  const closeFrame = useCallback(() => window.parent.postMessage({ type: EMBED_CLOSE }, "*"), []);
  const close = embedded ? closeFrame : widget.close;
  const { messages, status, error, sendMessage, stop, regenerate } = chat;
  const busy = status === "submitted" || status === "streaming";
  const scrollRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, status, isOpen]);

  // Escape closes; focus goes back to the button that opened the panel.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        fabRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  // On phones the panel covers the page, so the page behind should not scroll.
  useEffect(() => {
    if (embedded || !isOpen || !window.matchMedia("(max-width: 639px)").matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen, embedded]);

  const lastIsUser = messages.at(-1)?.role === "user";

  return (
    <>
      {!embedded && (
      <button
        ref={fabRef}
        type="button"
        onClick={isOpen ? close : open}
        aria-expanded={isOpen}
        aria-controls="chat-panel"
        className={`fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 inline-flex h-10 items-center gap-[7px] rounded-full border border-white/15 bg-ink pr-[15px] pl-3 text-[13.5px] font-semibold tracking-[-0.005em] text-white transition hover:-translate-y-0.5 hover:shadow-lift sm:right-5 sm:bottom-5 ${isOpen ? "max-sm:hidden" : ""}`}
      >
        {isOpen ? <CloseIcon size={17} /> : <ChatIcon size={17} />}
        {isOpen ? "Close" : "Ask us"}
      </button>
      )}

      <section
        id="chat-panel"
        role="dialog"
        aria-label="Ask Greedy Adventures"
        hidden={!isOpen}
        className={embedded
          ? "fixed inset-0 flex flex-col overflow-hidden bg-white"
          : "fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:right-5 sm:bottom-[76px] sm:h-[min(680px,calc(100dvh-104px))] sm:w-[400px] sm:rounded-[20px] sm:border sm:border-line sm:shadow-panel"}
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 pt-4 pb-3.5">
          <div>
            <h2 className="display text-[28px]">Ask us</h2>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              Answers from greedyadventures.com. Not sure? A person calls you back.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              close();
              fabRef.current?.focus();
            }}
            aria-label="Close chat"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink transition hover:bg-mist"
          >
            <CloseIcon size={16} />
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-end">
              <p className="display text-[44px] leading-[0.95]">
                Nervous?
                <br />
                Good.
                <br />
                Ask away.
              </p>
              <p className="mt-3 text-[14px] text-muted">
                Tell us where you are headed or ask anything about a first jump.
              </p>
              <div className="mt-5 flex flex-col items-start gap-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-line bg-white px-4 py-2 text-left text-[14px] text-ink transition hover:border-ink-2"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Messages messages={messages} onAsk={ask} streaming={busy} />
          )}

          {busy && lastIsUser && <Typing />}

          {error && (
            <div className="rounded-card border border-line p-4 text-[14px]">
              <p className="text-ink">That didn&apos;t go through. Check your connection and try again.</p>
              <button
                type="button"
                onClick={() => regenerate()}
                className="mt-3 inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13.5px] font-medium text-white hover:bg-black"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        <Composer busy={busy} autoFocus={isOpen} onSend={(text) => sendMessage({ text })} onStop={stop} />
      </section>
    </>
  );
}
