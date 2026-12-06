import { listRows } from "@/lib/bookings/repo";

// Answers the team wrote in /admin. They are added to the model's instructions
// on every chat request and count as booking facts, so a question the bot once
// handed to a person is answered directly next time.

export type Faq = { id: string; question: string; answer: string; created_at: string; updated_at?: string };

// Kept on globalThis: Next can load this module twice (server actions and route
// handlers), and a save in /admin must clear the cache the chat route reads.
const g = globalThis as { __faqCache?: { at: number; faqs: Faq[] } | null };
const TTL = 5_000;

export async function getFaqs(fresh = false): Promise<Faq[]> {
  const cache = g.__faqCache;
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.faqs;
  try {
    const faqs = await listRows<Faq>("faqs", 200);
    g.__faqCache = { at: Date.now(), faqs };
    return faqs;
  } catch (e) {
    console.error("faq read failed", e);
    return g.__faqCache?.faqs ?? [];
  }
}

export function forgetFaqs() {
  g.__faqCache = null;
}

export function faqInstructions(faqs: Faq[]): string {
  if (faqs.length === 0) return "";
  const list = faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n");
  return `\n\nAnswers approved by the Greedy Adventures team
- These count as booking facts, exactly like tool results. When a question matches one, answer from it and do not call offerCallback for that point.
- If the approved answers and tool results together answer everything the user asked, do not call offerCallback at all and do not mention a call back.

${list}`;
}
