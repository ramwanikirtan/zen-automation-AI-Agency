import "server-only";
import { sendConfirmation, sendNotification } from "@/lib/email/send";
import { allowAttempt } from "@/lib/rate-limit";
import { serviceClient } from "@/lib/supabase/service";
import type { SubmitTools } from "./submit";

/** Attempts allowed per hour. */
const LIMITS = { visitor: 5, email: 3 };

/** Writes the reason to the server's log, never what the visitor wrote. */
export function report(problem: string, error: unknown) {
  const { code, name, message } = (error ?? {}) as { code?: string; name?: string; message?: string };
  console.error(problem, { code, name, message });
}

/** Real database and email. */
export function liveTools(): SubmitTools {
  return {
    allowAttempt: (kind, value) => allowAttempt(kind, value, LIMITS[kind], 3600),
    async saveLead(lead) {
      const { data, error } = await serviceClient().from("leads").insert(lead).select("id").single();
      if (error) throw error;
      return data.id as string;
    },
    async recordEmails(id, notification, confirmation) {
      const { error } = await serviceClient()
        .from("leads")
        .update({ notification_email: notification, confirmation_email: confirmation })
        .eq("id", id);
      if (error) throw error;
    },
    sendNotification,
    sendConfirmation,
    report,
  };
}
