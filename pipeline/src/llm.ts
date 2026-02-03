/**
 * LLM calls via Anthropic API. No runtime use — batch pipeline only.
 * Set ANTHROPIC_API_KEY. Model: PIPELINE_LLM_MODEL. Optional: PIPELINE_MAX_TOKENS per run.
 */

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

// Default: Claude Sonnet 4.5 (current Sonnet tier). Use claude-haiku-4-5-* for cheaper, claude-opus-4-5-* for premium.
const MODEL = process.env.PIPELINE_LLM_MODEL ?? "claude-sonnet-4-5-20250929";

const MAX_TOKENS_ENV = process.env.PIPELINE_MAX_TOKENS;
const MAX_TOKENS = MAX_TOKENS_ENV ? parseInt(MAX_TOKENS_ENV, 10) : 0;

let runInputTokens = 0;
let runOutputTokens = 0;

/** Reset token usage at the start of each pipeline run. Call from run-and-persist before runPipeline(). */
export function resetTokenUsage(): void {
  runInputTokens = 0;
  runOutputTokens = 0;
}

/** Return current run token usage (input, output, total). */
export function getTokenUsage(): { input: number; output: number; total: number } {
  return {
    input: runInputTokens,
    output: runOutputTokens,
    total: runInputTokens + runOutputTokens,
  };
}

function checkTokenLimit(): void {
  if (MAX_TOKENS <= 0) return;
  const total = runInputTokens + runOutputTokens;
  if (total >= MAX_TOKENS) {
    throw new Error(
      `Pipeline token limit reached: ${total} >= ${MAX_TOKENS} (PIPELINE_MAX_TOKENS). Stop to avoid overspend.`
    );
  }
}

export async function complete(system: string, user: string): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is required for the pipeline");
  }
  checkTokenLimit();

  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system,
    messages: [{ role: "user", content: user }],
  });

  const usage = msg.usage;
  if (usage) {
    runInputTokens += usage.input_tokens;
    runOutputTokens += usage.output_tokens;
  }
  checkTokenLimit();

  const text = msg.content.find((c) => c.type === "text");
  return text && "text" in text ? text.text : "";
}

/**
 * Extract JSON from model output (handles markdown code blocks).
 */
export function parseJson<T>(raw: string): T {
  const trimmed = raw.trim();
  const codeMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const toParse = codeMatch ? codeMatch[1].trim() : trimmed;
  return JSON.parse(toParse) as T;
}
