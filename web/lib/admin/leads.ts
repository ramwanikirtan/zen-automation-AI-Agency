import type { ChatMessage } from "@/lib/chat/schema";

export const STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type LeadStatus = (typeof STATUSES)[number];
export const isStatus = (value: unknown): value is LeadStatus => STATUSES.includes(value as LeadStatus);

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};
export const TYPE_LABEL = { project: "Project", question: "Question" } as const;

export interface Lead {
  id: string;
  type: keyof typeof TYPE_LABEL;
  name: string;
  email: string;
  company: string | null;
  message: string;
  status: LeadStatus;
  language: "en" | "hu";
  notification_email: "pending" | "sent" | "failed";
  confirmation_email: "pending" | "sent" | "failed";
  created_at: string;
  /** The chat with the AI. Not part of LEAD_COLUMNS, because the list does not need it. */
  chat?: ChatMessage[] | null;
}
export const LEAD_COLUMNS =
  "id, type, name, email, company, message, status, language, notification_email, confirmation_email, created_at";

/** Makes typed text safe inside a LIKE pattern, so % and _ mean themselves. */
export const likePattern = (text: string) => `%${text.toLowerCase().replace(/[\\%_]/g, "\\$&")}%`;

const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Budapest" });
export const formatDate = (value: string) => dateTime.format(new Date(value));
