import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "./schema";

// CHAT_MODEL in .env.local chooses the model: "groq" is free and meant for testing, "claude" is
// for the launch and costs money. The Privacy page names the company, so change both together.

/** Money is counted in millionths of a dollar. That makes $4 per million tokens exactly 4 per token. */
export interface Model {
  /** The most that one answer can cost. */
  worstCost(instructions: string, messages: ChatMessage[]): number;
  ask(instructions: string, messages: ChatMessage[]): Promise<ModelAnswer>;
}
export interface ModelAnswer {
  /** Null when the model declined or did not finish. */
  text: string | null;
  cost: number;
}

/** `charged` is false only when the provider certainly did not count the request. */
export class ModelError extends Error {
  constructor(message: string, readonly charged: boolean, readonly busy = false) {
    super(message);
  }
  static fromStatus(provider: string, status: number) {
    return new ModelError(`${provider} answered ${status}`, status >= 500, status === 429 || status === 529);
  }
}

/** Includes what the model thinks before it answers. */
const MAX_OUTPUT = 2000;
const TIMEOUT = 25_000;

/** A token is at least one byte, so this never guesses too low. */
const mostTokens = (instructions: string, messages: ChatMessage[]) =>
  Buffer.byteLength(instructions) + messages.reduce((sum, { content }) => sum + Buffer.byteLength(content) + 20, 200);

function claude(apiKey: string): Model {
  const price = { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 };
  // One try only: a second one could cost more than was set aside.
  const client = new Anthropic({ apiKey, timeout: TIMEOUT, maxRetries: 0 });
  return {
    worstCost: (instructions, messages) => Math.ceil(mostTokens(instructions, messages) * price.cacheWrite + MAX_OUTPUT * price.output),
    async ask(instructions, messages) {
      try {
        // No fallback model for declined questions: they go to a person, and the cost stays known.
        const { content, stop_reason, usage } = await client.messages.create({
          model: "claude-opus-5-6",
          max_tokens: MAX_OUTPUT,
          output_config: { effort: "low" },
          system: [{ type: "text", text: instructions, cache_control: { type: "ephemeral" } }],
          messages,
        });
        return {
          text: stop_reason === "end_turn" ? content.map((block) => (block.type === "text" ? block.text : "")).join("") : null,
          cost: Math.ceil(usage.input_tokens * price.input + (usage.cache_creation_input_tokens ?? 0) * price.cacheWrite
            + (usage.cache_read_input_tokens ?? 0) * price.cacheRead + usage.output_tokens * price.output),
        };
      } catch (error) {
        if (error instanceof Anthropic.APIError && error.status) throw ModelError.fromStatus("Claude", error.status);
        throw error;
      }
    },
  };
}

function groq(apiKey: string): Model {
  // The free plan charges nothing. Counting the list price keeps the cap true if the account is ever upgraded.
  const price = { input: 0.33, output: 0.71 };
  return {
    worstCost: (instructions, messages) => Math.ceil(mostTokens(instructions, messages) * price.input + MAX_OUTPUT * price.output),
    async ask(instructions, messages) {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          max_completion_tokens: MAX_OUTPUT,
          // On "low" it mixed up which service uses which tool.
          reasoning_effort: "medium",
          include_reasoning: false,
          messages: [{ role: "system", content: instructions }, ...messages],
        }),
        signal: AbortSignal.timeout(TIMEOUT),
        cache: "no-store",
      });
      if (!response.ok) throw ModelError.fromStatus("Groq", response.status);
      const { choices, usage } = await response.json();
      return {
        text: choices[0].finish_reason === "stop" ? choices[0].message.content : null,
        cost: Math.ceil(usage.prompt_tokens * price.input + usage.completion_tokens * price.output),
      };
    },
  };
}

/** Null when no model is chosen or its key is missing. */
export function chosenModel(): Model | null {
  const { CHAT_MODEL, GROQ_API_KEY, ANTHROPIC_API_KEY } = process.env;
  if (CHAT_MODEL === "groq" && GROQ_API_KEY) return groq(GROQ_API_KEY);
  if (CHAT_MODEL === "claude" && ANTHROPIC_API_KEY) return claude(ANTHROPIC_API_KEY);
  return null;
}
