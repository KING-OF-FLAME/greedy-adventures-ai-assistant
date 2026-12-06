import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";

// Phase 2 stub: answers in the AI SDK v7 UI message stream format with no model.
// Phase 3 replaces this with streamText + the model from env (AI_MODEL).
export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const turns = messages.filter((m) => m.role === "user").length;

  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: "start" });
      writer.write({ type: "text-start", id: "stub" });
      for (const word of ["Stub ", "reply ", `to message ${turns}.`]) {
        writer.write({ type: "text-delta", id: "stub", delta: word });
      }
      writer.write({ type: "text-end", id: "stub" });
      writer.write({ type: "finish" });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
