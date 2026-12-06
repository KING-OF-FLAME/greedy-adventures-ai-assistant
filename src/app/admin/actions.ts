"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ADMIN_COOKIE, SESSION_HOURS, checkPassword, isAdmin, sessionValue } from "@/lib/admin/auth";
import { setSetting } from "@/lib/bookings/repo";
import { sendLeadEmail } from "@/lib/notify/mail";

export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const attempt = String(form.get("password") ?? "");
  if (!checkPassword(attempt)) {
    // A short pause makes guessing slow.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That password is not right." };
  }
  (await cookies()).set(ADMIN_COOKIE, sessionValue()!, {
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
