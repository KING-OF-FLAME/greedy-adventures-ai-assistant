"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_COOKIE, SESSION_HOURS, checkPassword, isAdmin, sessionValue } from "@/lib/admin/auth";
import { setSetting } from "@/lib/bookings/repo";
import { sendLeadEmail, storedSmtp, type StoredSmtp } from "@/lib/notify/mail";
import { seal } from "@/lib/secret/box";

export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const attempt = String(form.get("password") ?? "");
  if (!(await checkPassword(attempt))) {
    // A short pause makes guessing slow.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That password is not right." };
  }
  (await cookies()).set(ADMIN_COOKIE, (await sessionValue())!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export type NotifyState = { ok?: string; error?: string };

/** Saves the address that gets an email for each new lead. Empty turns emails off. */
export async function saveNotifyEmail(_: NotifyState, form: FormData): Promise<NotifyState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const raw = String(form.get("email") ?? "").trim();
  if (raw && !z.email().safeParse(raw).success) return { error: "Enter a valid email address." };
  try {
    await setSetting("notify_email", raw || null);
  } catch (e) {
    console.error("notify email save failed", e);
    return { error: "Could not save. Check the database settings." };
  }
  revalidatePath("/admin");
  return { ok: raw ? `Lead emails go to ${raw}.` : "Lead emails are off." };
}

/** Saves the mail server used to send lead emails. A blank password keeps the saved one. */
export async function saveSmtp(_: NotifyState, form: FormData): Promise<NotifyState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const host = get("host");
  if (!host) {
    try {
      await setSetting("smtp", null);
    } catch (e) {
      console.error("smtp settings clear failed", e);
      return { error: "Could not save. Check the database settings." };
    }
    revalidatePath("/admin");
    return { ok: "Mail server removed. The environment settings are used if present." };
  }
  if (!/^[a-z0-9.-]+$/i.test(host)) return { error: "Enter a host name, for example smtp.gmail.com." };
  const port = Number(get("port") || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { error: "Enter a port number, usually 465 or 587." };
  const user = get("user");
  const from = get("from") || user;
  if (!from) return { error: "Enter a sender address or a username." };
  if (from.length > 200 || user.length > 200) return { error: "That is too long." };
  const pass = String(form.get("pass") ?? "");
  const current = await storedSmtp();
  const passSealed = pass ? seal(pass) : current?.passSealed;
  const value: StoredSmtp = { host, port, user: user || undefined, from, passSealed };
  try {
    await setSetting("smtp", JSON.stringify(value));
  } catch (e) {
    console.error("smtp settings save failed", e);
    return { error: "Could not save. Check the database settings." };
  }
  revalidatePath("/admin");
  return { ok: `Mail server saved: ${host}:${port}.` };
}

export async function sendTestEmail(): Promise<NotifyState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const result = await sendLeadEmail({
    subject: "Test: lead emails are working",
    fields: [["Note", "New booking requests and call backs will arrive like this."]],
  });
  if (result === "sent") return { ok: "Test email sent. Check the inbox (and spam)." };
  if (result === "skipped") return { error: "Not sent: set the email address above and the SMTP settings first." };
  return { error: "Sending failed. Check the SMTP settings; the server log has the details." };
}
