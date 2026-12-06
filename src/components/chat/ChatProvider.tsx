"use client";

import { useChat } from "@ai-sdk/react";
import type { ChatMessage } from "@/lib/tools";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ChatApi = ReturnType<typeof useChat<ChatMessage>>;

type ChatContextValue = {
  chat: ChatApi;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Opens the panel and sends a question, e.g. from a card on the page. */
  ask: (text: string) => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

// The chat lives above the page so the conversation survives closing the panel
// and any button on the page can start a question.
export function ChatProvider({ children, initialOpen = false }: { children: ReactNode; initialOpen?: boolean }) {
  const chat = useChat<ChatMessage>();
  const [isOpen, setIsOpen] = useState(initialOpen);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const { sendMessage, status } = chat;
  const ask = useCallback(
    (text: string) => {
      setIsOpen(true);
      if (status === "ready" || status === "error") void sendMessage({ text });
    },
    [sendMessage, status],
  );

  const value = useMemo(() => ({ chat, isOpen, open, close, ask }), [chat, isOpen, open, close, ask]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatWidget() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatWidget must be used inside ChatProvider");
  return ctx;
}
