import "server-only";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { sendConfirmation, sendNotification } from "@/lib/email/send";
import { env } from "@/lib/env";
import type { SubmitTools } from "./submit";

/** Attempts allowed per hour. */
const LIMITS = { visitor: 5, email: 3 };

/** Real database and email. The secret key skips Row Level Security, so this stays on the server. */
export function liveTools(): SubmitTools {
  const database = () =>
    createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    });

  return {
    async allowAttempt(kind, value) {
      const key = createHmac("sha256", env("RATE_LIMIT_SALT")).update(`${kind}:${value}`).digest("hex");
      const { data, error } = await database().rpc("allow_attempt", { p_key: key, p_limit: LIMITS[kind], p_seconds: 3600 });
      if (error) throw error;
      return data === true;
    },
    async saveLead(lead) {
      const { data, error } = await database().from("leads").insert(lead).select("id").single();
      if (error) throw error;
      return data.id as string;
    },
    async recordEmails(id, notification, confirmation) {
      const { error } = await database()
        .from("leads")
        .update({ notification_email: notification, confirmation_email: confirmation })
        .eq("id", id);
      if (error) throw error;
    },
    sendNotification,
    sendConfirmation,
    report(problem, error) {
      // Only the reason is logged, never what the visitor wrote.
      const { code, name, message } = (error ?? {}) as { code?: string; name?: string; message?: string };
      console.error(problem, { code, name, message });
    },
  };
}
