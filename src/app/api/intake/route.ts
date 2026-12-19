import { NextResponse } from "next/server";
import { DEFAULT_INTAKE_MODEL, FALLBACK_INTAKE_MODEL, IntakeCallError, callGeminiIntake } from "@/lib/intake/gemini";
import { MAX_DESCRIPTION_CHARS, parseIntakeResponse } from "@/lib/intake/schema";
import { INTAKE_RESERVE_USD, reserveLlmSpend, withinRateLimit } from "@/lib/server/guards";

/**
 * POST { description } → { lines: [{ line, inferred }] }
 * Every failure returns a `reason` the UI turns into a clear message plus the manual form.
 * Order matters: cheap checks first, the paid call last.
 */

type Reason = "bad_request" | "too_long" | "rate_limited" | "ai_disabled" | "daily_cap" | "timeout" | "upstream" | "invalid_output";

function fail(reason: Reason, status: number, detail?: string) {
  return NextResponse.json({ reason, detail }, { status });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { description?: unknown } | null;
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (!description) return fail("bad_request", 400);
  if (description.length > MAX_DESCRIPTION_CHARS) return fail("too_long", 413);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || process.env.AI_INTAKE_ENABLED === "false") return fail("ai_disabled", 503);

  if (!(await withinRateLimit("intake", request.headers))) return fail("rate_limited", 429);

  const budget = await reserveLlmSpend(INTAKE_RESERVE_USD);
  if (budget === "no_database") return fail("ai_disabled", 503, "No spend counter configured, so the AI is off.");
  if (budget === "cap_reached") return fail("daily_cap", 429);

  let raw: string;
  try {
    raw = await callGeminiIntake(description, apiKey, [process.env.GEMINI_MODEL || DEFAULT_INTAKE_MODEL, FALLBACK_INTAKE_MODEL]);
  } catch (err) {
    if (err instanceof IntakeCallError) {
      console.error("intake call failed", err.kind, err.message);
      return fail(err.kind === "timeout" ? "timeout" : "upstream", err.kind === "timeout" ? 504 : 502, err.message);
    }
    throw err;
  }

  const parsed = parseIntakeResponse(raw);
  if (!parsed.ok) {
    console.error("intake output rejected", parsed.reason, parsed.detail);
    return fail("invalid_output", 422, parsed.detail);
  }
  return NextResponse.json({ lines: parsed.lines });
}
