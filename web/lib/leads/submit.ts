import type { ChatMessage } from "@/lib/chat/schema";
import { leadSchema, TRAP_FIELD, type NewLead } from "./schema";

export type SubmitResult = "sent" | "invalid" | "tooMany" | "error";
export type EmailStatus = "sent" | "failed";

/** What the form needs from the outside world. Tests replace these. */
export interface SubmitTools {
  allowAttempt(kind: "visitor" | "email", value: string): Promise<boolean>;
  saveLead(lead: NewLead): Promise<string>;
  recordEmails(id: string, notification: EmailStatus, confirmation: EmailStatus): Promise<void>;
  sendNotification(id: string, lead: NewLead): Promise<void>;
  sendConfirmation(id: string, lead: NewLead): Promise<void>;
  report(problem: string, error: unknown): void;
}

export async function submitLead(fields: Record<string, unknown>, visitor: string, tools: SubmitTools, chat: ChatMessage[] = []): Promise<SubmitResult> {
  // A filled trap looks like success, so the spam program learns nothing.
  if (fields[TRAP_FIELD]) return "sent";

  const parsed = leadSchema.safeParse(fields);
  if (!parsed.success) return "invalid";
  const lead: NewLead = chat.length ? { ...parsed.data, chat } : parsed.data;

  let id: string;
  try {
    if (!(await tools.allowAttempt("visitor", visitor))) return "tooMany";
    if (!(await tools.allowAttempt("email", lead.email.toLowerCase()))) return "tooMany";
    id = await tools.saveLead(lead);
  } catch (error) {
    tools.report("The lead could not be saved", error);
    return "error";
  }

  // The lead is safe from here on. Nothing below may turn success into an error.
  const attempt = async (what: string, send: () => Promise<void>): Promise<EmailStatus> => {
    try {
      await send();
      return "sent";
    } catch (error) {
      tools.report(`The ${what} email for lead ${id} failed`, error);
      return "failed";
    }
  };
  const [notification, confirmation] = await Promise.all([
    attempt("notification", () => tools.sendNotification(id, lead)),
    attempt("confirmation", () => tools.sendConfirmation(id, lead)),
  ]);
  try {
    await tools.recordEmails(id, notification, confirmation);
  } catch (error) {
    tools.report(`The email status of lead ${id} could not be saved`, error);
  }
  return "sent";
}
