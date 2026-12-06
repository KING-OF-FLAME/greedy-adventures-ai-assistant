import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { getModel } from "@/lib/model";

export const maxDuration = 30;

// Phase 3: a real model, no tools yet. Phase 5 adds the tools and cards,
// Phase 7 the full system prompt.
const INSTRUCTIONS =
  "You are the booking assistant for Greedy Adventures, a skydiving booking site. " +
  "Keep replies short and plain. Do not state any prices, limits or facts yet: " +
  "say the package details are coming soon.";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: getModel(),
    instructions: INSTRUCTIONS,
    messages: await convertToModelMessages(messages),
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
