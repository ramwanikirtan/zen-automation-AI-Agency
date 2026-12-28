import "server-only";
import { getHome } from "@/lib/content";
import { env } from "@/lib/env";
import { report } from "@/lib/leads/tools";
import { allowAttempt } from "@/lib/rate-limit";
import { serviceClient } from "@/lib/supabase/service";
import type { ChatTools } from "./answer";
import { instructions } from "./instructions";
import { chosenModel } from "./models";
import { MAX_PER_DAY } from "./schema";

/** In millionths of a dollar. Without a readable number the chat stays off. */
const monthlyCap = () => Math.floor((Number(process.env.CHAT_MONTHLY_CAP_USD) || 0) * 1_000_000);

/** Real model and database. */
export const liveChatTools = (): ChatTools => ({
  model: chosenModel(),
  secret: env("RATE_LIMIT_SALT"),
  allowQuestion: (visitor) => allowAttempt("chat", visitor, MAX_PER_DAY, 86_400),
  instructions: async (language) => instructions(await getHome(language)),
  async reserve(amount) {
    const { data, error } = await serviceClient().rpc("reserve_ai_spending", { p_amount: amount, p_cap: monthlyCap() });
    if (error) throw error;
    return data as string | null;
  },
  async giveBack(month, amount) {
    const { error } = await serviceClient().rpc("return_ai_spending", { p_month: month, p_amount: amount });
    if (error) throw error;
  },
  report,
});
