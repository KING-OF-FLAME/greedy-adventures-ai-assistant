import { after } from "next/server";
import { z } from "zod";
import { callbackInput } from "@/lib/bookings/schema";
import { saveCallback, StorageNotConfigured } from "@/lib/bookings/repo";
import { callbackLead, sendLeadEmail } from "@/lib/notify/mail";

// Saves a call-back request from the hand-off card, after the user presses the button.
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Send the request as JSON." }, { status: 400 });
  }

  const parsed = callbackInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Check your number.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  try {
    const callback = await saveCallback(parsed.data);
    // Email the team after the response is sent; a mail problem never fails the request.
    after(() => sendLeadEmail(callbackLead(parsed.data)));
    return Response.json({ callback }, { status: 201 });
  } catch (err) {
    console.error("callback save failed", err);
    const message =
      err instanceof StorageNotConfigured
        ? "Call-backs are not switched on yet."
        : "We couldn't save your number. Please try again.";
    return Response.json({ error: message }, { status: 503 });
  }
}
