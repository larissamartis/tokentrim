import { INTAKE_SYSTEM_PROMPT, buildIntakeUserMessage } from "./prompt";
import { INTAKE_JSON_SCHEMA } from "./schema";

/**
 * Calls Gemini through the Interactions API (Google's recommended endpoint as of Dec 2026)
 * with a JSON schema as the required response format. Plain fetch, no SDK.
 * Docs: https://aistudio.google.com/docs/interactions, https://aistudio.google.com/docs/structured-output
 */

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
/**
 * Flash-Lite goes first: in live tests on the free tier, gemini-3.8-flash often returned
 * 503 "high demand" or took over 20s, while Flash-Lite answered this extraction task
 * correctly. Flash is the fallback when Flash-Lite is overloaded, rate-limited or slow.
 * The zod check gates both. Both calls together stay inside the per-request spend reserve.
 */
export const DEFAULT_INTAKE_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_INTAKE_MODEL = "gemini-3.8-flash";
export const MAX_OUTPUT_TOKENS = 2000;
/** Short wait on the fast model; the larger fallback gets longer. Total stays under 30s. */
export const TIMEOUT_MS = { first: 12_000, fallback: 18_000 };

export class IntakeCallError extends Error {
  constructor(
    public readonly kind: "timeout" | "rate_limited" | "upstream" | "empty",
    message: string,
    /** True when another model might succeed: overload, rate limit, timeout. */
    public readonly retryable = false,
  ) {
    super(message);
  }
}

export function buildInteractionRequest(description: string, model: string) {
  return {
    model,
    // The system prompt and the user's text go in one input, with the user's part fenced
    // and labelled as data, so instructions hidden in a description aren't followed.
    input: `${INTAKE_SYSTEM_PROMPT}\n\n${buildIntakeUserMessage(description)}`,
    generation_config: { max_output_tokens: MAX_OUTPUT_TOKENS },
    response_format: { type: "text", mime_type: "application/json", schema: INTAKE_JSON_SCHEMA },
  };
}

interface InteractionResponse {
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
}

/** Pull the model's text out of an Interactions response. Returns null if there isn't any. */
export function extractInteractionText(body: unknown): string | null {
  const steps = (body as InteractionResponse | null)?.steps;
  if (!Array.isArray(steps)) return null;
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step?.type !== "model_output" || !Array.isArray(step.content)) continue;
    const text = step.content.find((c) => c?.type === "text" && typeof c.text === "string")?.text;
    if (text) return text;
  }
  return null;
}

async function callModel(description: string, apiKey: string, model: string, timeoutMs: number): Promise<string> {
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(buildInteractionRequest(description, model)),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    throw new IntakeCallError(timedOut ? "timeout" : "upstream", timedOut ? `${model} took too long to respond.` : "Couldn't reach Gemini.", true);
  }

  if (res.status === 429) throw new IntakeCallError("rate_limited", `${model}: rate limit hit.`, true);
  if (!res.ok) {
    // Google's error bodies hold a code and message, never the key, so they're safe to log.
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new IntakeCallError("upstream", `${model} returned HTTP ${res.status}: ${detail}`, res.status >= 500);
  }

  const text = extractInteractionText(await res.json().catch(() => null));
  if (!text) throw new IntakeCallError("empty", "Gemini returned no text.");
  return text;
}

/** Calls each model in turn until one answers. Throws the last error if none do. */
export async function callGeminiIntake(description: string, apiKey: string, models: readonly string[] = [DEFAULT_INTAKE_MODEL, FALLBACK_INTAKE_MODEL]): Promise<string> {
  let lastError: unknown;
  for (const [i, model] of models.entries()) {
    try {
      return await callModel(description, apiKey, model, i === 0 ? TIMEOUT_MS.first : TIMEOUT_MS.fallback);
    } catch (err) {
      lastError = err;
      if (!(err instanceof IntakeCallError && err.retryable)) throw err;
      console.warn("intake model unavailable, trying next", err.message);
    }
  }
  throw lastError;
}
