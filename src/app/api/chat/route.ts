import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
} from "ai";
import { getModel } from "@/lib/model";
import { refreshCatalog } from "@/lib/knowledge/catalog";
import { documentContext, usedSources } from "@/lib/knowledge/documents";
import { faqInstructions, getFaqs } from "@/lib/knowledge/faqs";
import { INSTRUCTIONS } from "@/lib/prompt";
import { tools, type ChatMessage } from "@/lib/tools";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: ChatMessage[] } = await req.json();
  // The team's package edits and approved answers from /admin, and the
  // passages of uploaded documents that best match the latest question.
  const question = lastUserText(messages);
  const [, faqs, docs] = await Promise.all([refreshCatalog(), getFaqs(), documentContext(question)]);

  const result = streamText({
    model: await getModel(),
    instructions: INSTRUCTIONS + faqInstructions(faqs) + docs.text,
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: isStepCount(5),
  });

  const stream = createUIMessageStream<ChatMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      // Forward the model's chunks in order, then add the sources and finish.
      const reader = toUIMessageStream({ stream: result.stream, originalMessages: messages, sendFinish: false }).getReader();
      for (let r = await reader.read(); !r.done; r = await reader.read()) writer.write(r.value);
      // When document excerpts were given, check which ones the finished reply
      // used and send their names, so the chat can show the source under it.
      if (docs.hits.length > 0) {
        const [text, steps] = await Promise.all([result.text, result.steps]);
        const results = steps.flatMap((s) => s.toolResults);
        // A reply that hands the question to a person did not come from a document.
        const handedOff = results.some((t) => t.toolName === "offerCallback");
        const toolText = JSON.stringify(results.map((t) => t.output));
        const sources = handedOff ? [] : await usedSources(question, text, docs.hits, toolText);
        if (sources.length) writer.write({ type: "message-metadata", messageMetadata: { sources } });
      }
      writer.write({ type: "finish" });
    },
  });

  return createUIMessageStreamResponse({ stream });
}

function lastUserText(messages: ChatMessage[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user");
  return last?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? "";
}
