"use server";

import { submitLead, type SubmitResult } from "@/lib/leads/submit";
import { liveTools } from "@/lib/leads/tools";
import { visitorAddress } from "@/lib/rate-limit";

export interface ContactState {
  result?: SubmitResult;
  /** What the visitor typed, so that nothing is lost when something goes wrong. */
  values?: Record<string, string>;
}

const FIELDS = ["type", "name", "email", "company", "message"];

export async function sendContactForm(_previous: ContactState, form: FormData): Promise<ContactState> {
  const result = await submitLead(Object.fromEntries(form), await visitorAddress(), liveTools());
  if (result === "sent") return { result };
  return { result, values: Object.fromEntries(FIELDS.map((name) => [name, String(form.get(name) ?? "").slice(0, 6000)])) };
}
