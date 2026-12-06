import { z } from "zod";
import { insert } from "@/lib/bookings/repo";

// Thumbs up or down on an answer. Thumbs down lands in /admin under
// "Needs an answer", where the team can write the right answer as an FAQ.
const input = z.object({
  rating: z.enum(["up", "down"]),
  question: z.string().trim().min(1).max(1000),
  answer: z.string().max(4000).default(""),
});

export async function POST(req: Request) {
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad feedback." }, { status: 400 });
  try {
    await insert("feedback", { ...parsed.data, resolved: false });
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("feedback save failed", e);
    return Response.json({ error: "Could not save." }, { status: 503 });
  }
}
