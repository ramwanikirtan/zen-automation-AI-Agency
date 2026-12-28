"use server";

import { headers } from "next/headers";
import { submitLead, type SubmitResult } from "@/lib/leads/submit";
import { liveTools } from "@/lib/leads/tools";

export interface ContactState {
  result?: SubmitResult;
  /** What the visitor typed, so that nothing is lost when something goes wrong. */
  values?: Record<string, string>;
}

const FIELDS = ["type", "name", "email", "company", "message"];

export async function sendContactForm(_previous: ContactState, form: FormData): Promise<ContactState> {
  const list = await headers();
  // Vercel sets this header itself, so visitors cannot fake it there.
  const visitor = list.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const result = await submitLead(Object.fromEntries(form), visitor, liveTools());
  if (result === "sent") return { result };
  return { result, values: Object.fromEntries(FIELDS.map((name) => [name, String(form.get(name) ?? "").slice(0, 6000)])) };
}
