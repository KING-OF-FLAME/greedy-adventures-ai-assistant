"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_HOURS, checkPassword, sessionValue } from "@/lib/admin/auth";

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
