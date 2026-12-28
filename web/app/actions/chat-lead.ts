"use server";

import type { ChatLeadResult } from "@/content/chat";
import { historySchema } from "@/lib/chat/schema";
import { isOurs } from "@/lib/chat/signature";
import { env } from "@/lib/env";
import { submitLead } from "@/lib/leads/submit";
import { liveTools } from "@/lib/leads/tools";
import { visitorAddress } from "@/lib/rate-limit";

export interface ChatLeadState {
  result?: ChatLeadResult;
  values?: Record<string, string>;
}

/** Saves the visitor's details and the chat, only when they ticked the box. */
export async function sendChatLead(_previous: ChatLeadState, form: FormData): Promise<ChatLeadState> {
  const values = Object.fromEntries(["name", "email", "message"].map((name) => [name, String(form.get(name) ?? "").slice(0, 6000)]));
  if (form.get("consent") !== "yes") return { result: "noConsent", values };

  let chat: unknown;
  try {
    chat = JSON.parse(String(form.get("history")));
  } catch {
    return { result: "invalid", values };
  }
  const history = historySchema.safeParse(chat);
  if (!history.success || !isOurs(history.data, String(form.get("signature") ?? ""), env("RATE_LIMIT_SALT"))) return { result: "invalid", values };

  const fields = { ...Object.fromEntries(form), type: "question", company: "" };
  const result = await submitLead(fields, await visitorAddress(), liveTools(), history.data);
  return result === "sent" ? { result } : { result, values };
}
