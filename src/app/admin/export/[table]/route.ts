import { isAdmin } from "@/lib/admin/auth";
import { bookingView, callbackView, toCsv } from "@/lib/admin/rows";
import { listRows, type StoredBooking, type StoredCallback } from "@/lib/bookings/repo";

// CSV download of one table for the admin page. Same login as the page.
export async function GET(_: Request, ctx: RouteContext<"/admin/export/[table]">) {
  if (!(await isAdmin())) return new Response("Not signed in.", { status: 401 });
  const { table } = await ctx.params;

  let csv: string;
  if (table === "bookings") csv = toCsv((await listRows<StoredBooking>("bookings", 5000)).map(bookingView));
  else if (table === "callbacks") csv = toCsv((await listRows<StoredCallback>("callback_requests", 5000)).map(callbackView));
  else return new Response("Unknown table.", { status: 404 });

  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="greedy-${table}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
