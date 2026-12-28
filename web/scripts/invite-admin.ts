// Invites one person to the dashboard: npm run invite -- someone@example.com
// Creates the account, marks it as admin and emails a link to choose a password.
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { accountMessage } from "../lib/email/messages.ts";

process.loadEnvFile(".env.local");
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, RESEND_API_KEY, EMAIL_FROM, SITE_URL } = process.env;
const email = process.argv[2]?.trim().toLowerCase();
if (!email?.includes("@")) throw new Error("Write the email address: npm run invite -- someone@example.com");
if (!url || !key || !RESEND_API_KEY || !EMAIL_FROM || !SITE_URL) throw new Error("Fill in .env.local first.");

const { auth } = createClient(url, key, { auth: { persistSession: false } });
let kind: "invite" | "recovery" = "invite";
let link = await auth.admin.generateLink({ type: "invite", email });
if (link.error?.code === "email_exists") {
  kind = "recovery";
  link = await auth.admin.generateLink({ type: "recovery", email });
}
if (link.error) throw link.error;

const role = await auth.admin.updateUserById(link.data.user.id, { app_metadata: { role: "admin" } });
if (role.error) throw role.error;

const target = `${SITE_URL}/admin/confirm?type=${kind}&token=${link.data.properties.hashed_token}`;
const sent = await new Resend(RESEND_API_KEY).emails.send({ from: EMAIL_FROM, to: email, ...accountMessage(kind, target) });
if (sent.error) throw sent.error;
console.log(`Sent a ${kind === "invite" ? "new account" : "new password"} link to ${email}.`);
