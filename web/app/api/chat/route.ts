import { answerQuestion } from "@/lib/chat/answer";
import type { ChatResult } from "@/lib/chat/schema";
import { liveChatTools } from "@/lib/chat/tools";
import { visitorAddress } from "@/lib/rate-limit";

export const maxDuration = 40;

const answer = (result: ChatResult) => Response.json(result, { headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  // Other websites cannot send this type without permission, so they cannot use up our chat.
  if (request.headers.get("content-type") !== "application/json") return answer({ problem: "invalid" });
  const text = await request.text();
  if (text.length > 100_000) return answer({ problem: "invalid" });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return answer({ problem: "invalid" });
  }
  return answer(await answerQuestion(body, await visitorAddress(), liveChatTools()));
}
