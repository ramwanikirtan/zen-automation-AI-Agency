"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/admin/AdminForm";
import { requireAdmin, sessionClient } from "@/lib/auth";
import { sendRecovery } from "@/lib/email/send";
import { env } from "@/lib/env";
import { allowAttempt, visitorAddress } from "@/lib/rate-limit";
import { serviceClient } from "@/lib/supabase/service";

const QUARTER = 15 * 60;
const address = z.string().trim().toLowerCase().max(254).pipe(z.email());

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = address.safeParse(form.get("email")), password = String(form.get("password") ?? "");
  const wrong = { error: "The email address or password is wrong." };
  if (!email.success || !password) return wrong;
  if (!(await allowAttempt("login-visitor", await visitorAddress(), 10, QUARTER)) || !(await allowAttempt("login-email", email.data, 10, QUARTER))) {
    return { error: "Too many attempts. Please wait 15 minutes." };
  }
  const db = await sessionClient();
  const { data, error } = await db.auth.signInWithPassword({ email: email.data, password });
  if (error) return wrong;
  if (data.user.app_metadata.role !== "admin") {
    await db.auth.signOut();
    return wrong;
  }
  redirect("/admin");
}

export async function signOut() {
  await (await sessionClient()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function requestPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = address.safeParse(form.get("email"));
  if (!email.success) return { error: "Please enter your email address." };
  const allowed =
    (await allowAttempt("reset-visitor", await visitorAddress(), 5, 3600)) && (await allowAttempt("reset-email", email.data, 3, 3600));
  if (!allowed) return { error: "Too many attempts. Please wait an hour." };

  // Runs after the answer, so neither the text nor the timing shows who has an account.
  after(async () => {
    const { data, error } = await serviceClient().auth.admin.generateLink({ type: "recovery", email: email.data });
    if (error || data.user.app_metadata.role !== "admin") return;
    const token = data.properties.hashed_token;
    try {
      await sendRecovery(email.data, `${env("SITE_URL")}/admin/confirm?type=recovery&token=${token}`, token.slice(0, 32));
    } catch (problem) {
      console.error("The password email failed", (problem as Error).message);
    }
  });
  return { done: "If this address has a login, an email with a link is on its way." };
}

export async function confirmLink(_: FormState, form: FormData): Promise<FormState> {
  const link = z.object({ type: z.enum(["invite", "recovery"]), token: z.string().min(20).max(200) }).safeParse(Object.fromEntries(form));
  const failed = { error: "This link has expired or was already used. Ask for a new one on the login page." };
  if (!link.success) return failed;
  const { error } = await (await sessionClient()).auth.verifyOtp({ type: link.data.type, token_hash: link.data.token });
  if (error) return failed;
  redirect("/admin/password");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const password = String(form.get("password") ?? "");
  if (password.length < 12) return { error: "Please use at least 12 characters." };
  if (password !== form.get("repeat")) return { error: "The two passwords are different." };
  const { error } = await db.auth.updateUser({ password });
  if (error) return { error: error.code === "same_password" ? "This is already your password." : "The password could not be saved. Please sign in again and retry." };
  // Ends every other login, in case someone else had the old password.
  await db.auth.signOut({ scope: "others" });
  redirect("/admin?note=password");
}
