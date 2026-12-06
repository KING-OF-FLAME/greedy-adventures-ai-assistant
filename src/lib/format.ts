import type { Price } from "@/lib/data";

/** Total for several people, written the way the site writes the price (same symbol, same currency). */
export function formatTotal(price: Price, people: number) {
  const total = (price.amount * people).toLocaleString("en-US");
  return price.display.replace(/[\d,]+/, total);
}

/** "2026-12-24" -> "Thu, 24 Dec 2026" without time zone shifts. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
