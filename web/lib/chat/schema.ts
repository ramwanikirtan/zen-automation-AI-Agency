import { z } from "zod";

// Shared by the browser and the server.

export const MAX_QUESTION = 500;
/** Questions in one chat, and per visitor in one day. */
export const MAX_QUESTIONS = 20;
export const MAX_PER_DAY = 30;

const message = z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) });
export type ChatMessage = z.infer<typeof message>;

/** A finished chat always goes question, answer, question, answer. */
export const historySchema = z
  .array(message)
  .max(MAX_QUESTIONS * 2)
  .refine((all) => all.length % 2 === 0 && all.every(({ role }, i) => role === (i % 2 ? "assistant" : "user")));

export const chatRequestSchema = z.object({
  history: historySchema,
  signature: z.string().max(100),
  question: z.string().trim().min(1).max(MAX_QUESTION),
  language: z.enum(["en", "hu"]),
});

export type ChatProblem = "invalid" | "full" | "tooMany" | "busy" | "off" | "error";
export type ChatResult =
  /** `person` is true when the visitor should be offered a person. */
  | { history: ChatMessage[]; signature: string; person: boolean }
  | { problem: ChatProblem };
