import { listRows } from "@/lib/bookings/repo";
import { data, type Experience, type Package, type Price } from "@/lib/data";

// Packages added or edited in /admin (table catalog_packages) are applied on
// top of src/data/site-data.json. The chat, the booking check and the lead
// emails all read packages through src/lib/data, so after refreshCatalog() they
// see the admin's prices and inclusions. Rows marked removed hide a package;
// deleted ones are removed as well and drop out of the admin list.

export type CatalogRow = {
  id: string;
  created_at: string;
  updated_at?: string;
  experience_id: string;
  package_id: string;
  name: string;
  description: string;
  price_amount: number;
  currency: string;
  included: string[];
  removed: boolean;
  /** Deleted in /admin: hidden like removed, and no longer listed there either. */
  deleted?: boolean;
};

const base: Experience[] = structuredClone(data.experiences);
// Shared on globalThis so a save in /admin clears the copy the chat route reads
// (Next can load this module once per server layer).
const g = globalThis as { __catalogCache?: { at: number; rows: CatalogRow[] } };
const TTL = 5_000;

const SYMBOL: Record<string, string> = { THB: "฿", USD: "$", INR: "₹", EUR: "€", GBP: "£" };

export function displayPrice(amount: number, currency: string) {
  const n = Number(amount).toLocaleString("en-US");
  return SYMBOL[currency] ? `${SYMBOL[currency]}${n}` : `${currency} ${n}`;
}

function toPackage(r: CatalogRow, old?: Package): Package {
  const price: Price = {
    amount: Number(r.price_amount),
    currency: r.currency as Price["currency"],
    display: displayPrice(r.price_amount, r.currency),
    per: "person",
  };
  return { ...old, id: r.package_id, name: r.name, description: r.description || old?.description || "", price, included: r.included };
}

export function apply(rows: CatalogRow[]) {
  data.experiences = base.map((e) => {
    const mine = rows.filter((r) => r.experience_id === e.id);
    if (mine.length === 0) return e;
    const packages = e.packages
      .map((p) => {
        const r = mine.find((x) => x.package_id === p.id);
        return r ? (r.removed ? null : toPackage(r, p)) : p;
      })
      .filter((p): p is Package => p !== null);
    for (const r of mine) if (!r.removed && !e.packages.some((p) => p.id === r.package_id)) packages.push(toPackage(r));
    return { ...e, packages };
  });
}

/** Loads the admin's package changes (cached for 5 seconds) and applies them. */
export async function refreshCatalog(fresh = false): Promise<CatalogRow[]> {
  if (fresh || !g.__catalogCache || Date.now() - g.__catalogCache.at > TTL) {
    try {
      g.__catalogCache = { at: Date.now(), rows: await listRows<CatalogRow>("catalog_packages", 500) };
    } catch (e) {
      console.error("catalog read failed", e);
      g.__catalogCache ??= { at: Date.now(), rows: [] };
    }
  }
  apply(g.__catalogCache.rows);
  return g.__catalogCache.rows;
}

export const baseExperiences = () => base;
