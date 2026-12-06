import { after } from "next/server";
import { z } from "zod";
import { bookingInput } from "@/lib/bookings/schema";
import { saveBooking, StorageNotConfigured } from "@/lib/bookings/repo";
import { refreshCatalog } from "@/lib/knowledge/catalog";
import { bookingLead, sendLeadEmail } from "@/lib/notify/mail";

// The only place a booking is written. The chat model cannot reach it: it can
// only show the booking card, and the card calls this after the user presses
// Confirm.
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Send the booking as JSON." }, { status: 400 });
  }

  await refreshCatalog(); // packages edited in /admin
  const parsed = bookingInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Some details need fixing.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  try {
    const booking = await saveBooking(parsed.data);
    // Email the team after the response is sent; a mail problem never fails the booking.
    after(() => sendLeadEmail(bookingLead(booking)));
    return Response.json({ booking }, { status: 201 });
  } catch (err) {
    console.error("booking save failed", err);
    const message =
      err instanceof StorageNotConfigured
        ? "Bookings are not switched on yet. Please ask for a call back instead."
        : "We couldn't save your request. Please try again.";
    return Response.json({ error: message }, { status: 503 });
  }
}
