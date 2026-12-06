import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
} from "ai";
import { getModel } from "@/lib/model";
import { refreshCatalog } from "@/lib/knowledge/catalog";
import { faqInstructions, getFaqs } from "@/lib/knowledge/faqs";
import { INSTRUCTIONS } from "@/lib/prompt";
import { tools, type ChatMessage } from "@/lib/tools";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: ChatMessage[] } = await req.json();
  // The team's package edits and approved answers from /admin.
  const [, faqs] = await Promise.all([refreshCatalog(), getFaqs()]);

  const result = streamText({
    model: getModel(),
    instructions: INSTRUCTIONS + faqInstructions(faqs),
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
