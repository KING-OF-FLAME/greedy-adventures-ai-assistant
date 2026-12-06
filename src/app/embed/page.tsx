import type { Metadata } from "next";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { ChatWidget } from "@/components/chat/ChatWidget";

export const metadata: Metadata = {
  title: "Ask Greedy Adventures",
  robots: { index: false },
};

// The chat on its own, for the iframe that public/embed.js puts on another site.
export default function EmbedPage() {
  return (
    <ChatProvider initialOpen>
      <ChatWidget embedded />
    </ChatProvider>
  );
}
