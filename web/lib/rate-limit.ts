import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { env } from "./env";
import { serviceClient } from "./supabase/service";

/** Counts one attempt and says whether it is allowed. Only a salted hash of the value is stored. */
export async function allowAttempt(kind: string, value: string, limit: number, seconds: number): Promise<boolean> {
  const key = createHmac("sha256", env("RATE_LIMIT_SALT")).update(`${kind}:${value}`).digest("hex");
  const { data, error } = await serviceClient().rpc("allow_attempt", { p_key: key, p_limit: limit, p_seconds: seconds });
  if (error) throw error;
  return data === true;
}

export async function visitorAddress(): Promise<string> {
  // Vercel sets this header itself, so visitors cannot fake it there.
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
