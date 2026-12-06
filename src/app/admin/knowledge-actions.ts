"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/admin/auth";
import { deleteRow, insert, listRows, updateRow } from "@/lib/bookings/repo";
import { refreshCatalog, type CatalogRow } from "@/lib/knowledge/catalog";
import { forgetFaqs } from "@/lib/knowledge/faqs";
import { deleteDocument, forgetDocumentCount, removeDraft } from "@/lib/knowledge/documents";
import { data } from "@/lib/data";

export type FormState = { ok?: string; error?: string };

const done = (ok: string): FormState => {
  revalidatePath("/admin");
  return { ok };
};
const fail = (e: unknown, what: string): FormState => {
  console.error(`${what} failed`, e);
  return { error: "Could not save. Check the database settings." };
};

const faqInput = z.object({
  question: z.string().trim().min(3, "Write the question.").max(500),
  answer: z.string().trim().min(1, "Write the answer.").max(2000),
});

/** Saves an answer the bot will use from now on. From "Needs an answer" it also closes that item. */
export async function saveFaq(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const parsed = faqInput.safeParse({ question: form.get("question"), answer: form.get("answer") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const id = String(form.get("id") ?? "");
  const feedbackId = String(form.get("feedbackId") ?? "");
  const [draftDoc, draftIndex] = String(form.get("draft") ?? "").split(":");
  try {
    if (id) await updateRow("faqs", id, { ...parsed.data, updated_at: new Date().toISOString() });
    else await insert("faqs", parsed.data);
    if (feedbackId) await updateRow("feedback", feedbackId, { resolved: true });
    if (draftDoc) await removeDraft(draftDoc, Number(draftIndex));
  } catch (e) {
    return fail(e, "faq save");
  }
  forgetFaqs();
  return done(id ? "Answer updated. The assistant uses it from the next question." : "Saved. The assistant uses this answer from the next question.");
}

export async function deleteFaq(form: FormData) {
  if (!(await isAdmin())) return;
  await deleteRow("faqs", String(form.get("id")));
  forgetFaqs();
  revalidatePath("/admin");
}

export async function dismissFeedback(form: FormData) {
  if (!(await isAdmin())) return;
  await updateRow("feedback", String(form.get("id")), { resolved: true });
  revalidatePath("/admin");
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const pkgInput = z.object({
  experienceId: z.string().refine((v) => data.experiences.some((e) => e.id === v), "Choose an experience."),
  packageId: z.string().regex(/^[a-z0-9-]{1,60}$/).optional(),
  name: z.string().trim().min(1, "Enter a name.").max(80),
  description: z.string().trim().max(600),
  price: z.coerce.number({ error: "Enter a price." }).min(0, "Enter a price.").max(100_000_000),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a 3-letter currency code, e.g. THB."),
  included: z.string().max(3000),
});

/** Adds a package or changes one. Changes are stored on top of the site data, which stays untouched. */
export async function savePackage(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const get = (k: string) => String(form.get(k) ?? "");
  const parsed = pkgInput.safeParse({
    experienceId: get("experienceId"),
    packageId: get("packageId") || undefined,
    name: get("name"),
    description: get("description"),
    price: get("price"),
    currency: get("currency"),
    included: get("included"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const packageId = v.packageId || slug(v.name);
  if (!packageId) return { error: "Enter a name with letters or numbers." };
  const row = {
    experience_id: v.experienceId,
    package_id: packageId,
    name: v.name,
    description: v.description,
    price_amount: v.price,
    currency: v.currency,
    included: v.included.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20),
    removed: false,
    deleted: false,
  };
  try {
    await upsertCatalog(row);
  } catch (e) {
    return fail(e, "package save");
  }
  await refreshCatalog(true);
  return done(`Saved ${v.name}. The assistant shows it from the next question.`);
}

/** Hides a package (it can be shown again) or, with delete, removes it for good. */
async function hideOrDelete(form: FormData, deleted: boolean) {
  if (!(await isAdmin())) return;
  const experienceId = String(form.get("experienceId"));
  const packageId = String(form.get("packageId"));
  const e = data.experiences.find((x) => x.id === experienceId);
  const p = e?.packages.find((x) => x.id === packageId);
  if (!p) return;
  // The row keeps the name and price, so the package is still known; existing
  // bookings also keep the name and price saved when they were confirmed.
  await upsertCatalog({
    experience_id: experienceId,
    package_id: packageId,
    name: p.name,
    description: p.description,
    price_amount: p.price.amount,
    currency: p.price.currency,
    included: p.included,
    removed: true,
    deleted,
  });
  await refreshCatalog(true);
  revalidatePath("/admin");
}

export async function removePackage(form: FormData) {
  await hideOrDelete(form, false);
}

export async function deletePackage(form: FormData) {
  await hideOrDelete(form, true);
}

/** Drops the admin's change, so the package is back to what the site data says (or gone, if it was added). */
export async function resetPackage(form: FormData) {
  if (!(await isAdmin())) return;
  await deleteRow("catalog_packages", String(form.get("id")));
  await refreshCatalog(true);
  revalidatePath("/admin");
}

async function upsertCatalog(row: Omit<CatalogRow, "id" | "created_at">) {
  const rows = await listRows<CatalogRow>("catalog_packages", 500);
  const existing = rows.find((r) => r.experience_id === row.experience_id && r.package_id === row.package_id);
  if (existing) await updateRow("catalog_packages", existing.id, { ...row, updated_at: new Date().toISOString() });
  else await insert("catalog_packages", row);
}

/** Deletes an uploaded document, its chunks and the stored original. */
export async function removeDocument(form: FormData) {
  if (!(await isAdmin())) return;
  const id = String(form.get("id") ?? "");
  if (id) await deleteDocument(id).catch((e) => console.error("document delete failed", e));
  forgetDocumentCount();
  revalidatePath("/admin");
}

/** Drops one suggested answer from a document without saving it. */
export async function dismissDraft(form: FormData) {
  if (!(await isAdmin())) return;
  const [doc, index] = String(form.get("draft") ?? "").split(":");
  if (doc) await removeDraft(doc, Number(index)).catch((e) => console.error("draft dismiss failed", e));
  revalidatePath("/admin");
}
