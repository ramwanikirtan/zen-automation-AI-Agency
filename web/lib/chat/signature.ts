import { createHmac, timingSafeEqual } from "node:crypto";
import type { ChatMessage } from "./schema";

// The chat lives in the visitor's browser, so the server signs it. A changed chat is refused:
// nobody can invent answers from us, or shorten a chat to get around the limit.

export function sign(history: ChatMessage[], secret: string) {
  if (!history.length) return "";
  return createHmac("sha256", secret).update(`chat:${JSON.stringify(history.map(({ role, content }) => [role, content]))}`).digest("base64url");
}

export function isOurs(history: ChatMessage[], signature: string, secret: string) {
  const expected = Buffer.from(sign(history, secret)), given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
