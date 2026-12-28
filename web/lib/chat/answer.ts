import { UNSURE } from "@/content/chat";
import type { Language } from "@/content/site";
import { PERSON } from "./instructions";
import { ModelError, type Model } from "./models";
import { chatRequestSchema, MAX_QUESTIONS, type ChatMessage, type ChatResult } from "./schema";
import { isOurs, sign } from "./signature";

/** What the chat needs from the outside world. Tests replace these. */
export interface ChatTools {
  model: Model | null;
  secret: string;
  allowQuestion(visitor: string): Promise<boolean>;
  instructions(language: Language): Promise<string>;
  /** Sets money aside. Null when the monthly cap would be passed. */
  reserve(amount: number): Promise<string | null>;
  giveBack(month: string, amount: number): Promise<void>;
  report(problem: string, error: unknown): void;
}

/** The model reads only the newest part of a long chat. An odd number, so it starts with a question. */
const REMEMBERED = 9;

export async function answerQuestion(body: unknown, visitor: string, tools: ChatTools): Promise<ChatResult> {
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) return { problem: "invalid" };
  const { history, signature, question, language } = parsed.data, { model, secret } = tools;
  if (!isOurs(history, signature, secret)) return { problem: "invalid" };
  if (history.length >= MAX_QUESTIONS * 2) return { problem: "full" };
  if (!model) return { problem: "off" };

  let month: string | null = null, unused = 0;
  try {
    if (!(await tools.allowQuestion(visitor))) return { problem: "tooMany" };
    const instructions = await tools.instructions(language);
    const asked: ChatMessage[] = [...history, { role: "user", content: question }], recent = asked.slice(-REMEMBERED);
    const reserved = model.worstCost(instructions, recent);
    month = await tools.reserve(reserved);
    if (!month) return { problem: "off" };

    const { text, cost } = await model.ask(instructions, recent).catch((error) => {
      if (error instanceof ModelError && !error.charged) unused = reserved;
      throw error;
    });
    unused = reserved - cost;
    const answer = text?.replaceAll(PERSON, "").replaceAll("**", "").trim().slice(0, 1500);
    const next: ChatMessage[] = [...asked, { role: "assistant", content: answer || UNSURE[language] }];
    return { history: next, signature: sign(next, secret), person: !answer || text!.includes(PERSON) };
  } catch (error) {
    tools.report("The chat could not answer", error);
    return { problem: error instanceof ModelError && error.busy ? "busy" : "error" };
  } finally {
    // When this fails, or when it is unclear what an answer cost, the money stays counted as spent.
    if (month && unused > 0) await tools.giveBack(month, unused).catch((error) => tools.report("Unused chat money was not given back", error));
  }
}
