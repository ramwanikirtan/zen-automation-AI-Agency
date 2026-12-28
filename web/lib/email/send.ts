import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";
import type { NewLead } from "@/lib/leads/schema";
import { accountMessage, confirmationMessage, notificationMessage, type Message } from "./messages";

async function send(to: string, replyTo: string, message: Message, idempotencyKey: string) {
  // Resend reports problems in the answer instead of throwing.
  const { error } = await new Resend(env("RESEND_API_KEY")).emails.send(
    { from: env("EMAIL_FROM"), to, replyTo, ...message },
    { idempotencyKey },
  );
  if (error) throw error;
}

export const sendNotification = (id: string, lead: NewLead) =>
  send(env("LEAD_NOTIFY_EMAIL"), lead.email, notificationMessage(lead), `lead-notification/${id}`);

export const sendConfirmation = (id: string, lead: NewLead) =>
  send(lead.email, env("LEAD_NOTIFY_EMAIL"), confirmationMessage(lead.language), `lead-confirmation/${id}`);

export const sendRecovery = (to: string, link: string, key: string) =>
  send(to, env("LEAD_NOTIFY_EMAIL"), accountMessage("recovery", link), `recovery/${key}`);
