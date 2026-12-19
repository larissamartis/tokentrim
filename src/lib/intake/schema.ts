import * as z from "zod/mini";
import type { WorkloadLine } from "../engine/types";
import { MODELS } from "../pricing/models";
import { LIMITS, newLine, workloadLineSchema } from "../workload/schema";

/**
 * What we ask the LLM to return, and how we check it.
 * The LLM only fills in workload fields. It never sees prices and never does maths.
 */

export const MAX_DESCRIPTION_CHARS = 2000;

export const INFERABLE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;
export type InferableField = (typeof INFERABLE_FIELDS)[number];

const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

/**
 * JSON Schema sent to the model as its required output format.
 * Kept deliberately loose: Gemini rejects schemas with too many constrained states
 * ("too many states for serving"). Only the model id is an enum, because a wrong id is
 * the one mistake we can't recover from. Ranges, limits and the inferred-field names
 * are enforced by zod below, which is the real gate.
 */
export const INTAKE_JSON_SCHEMA = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          modelId: { type: "string", enum: MODEL_IDS },
          requestsPerMonth: { type: "integer" },
          inputTokens: { type: "integer" },
          outputTokens: { type: "integer" },
          taskType: { type: "string" },
          quality: { type: "string" },
          cachedPrefixShare: { type: "number" },
          batchableShare: { type: "number" },
          alreadyCaching: { type: "boolean" },
          alreadyBatching: { type: "boolean" },
          inferred: { type: "array", items: { type: "string" } },
        },
        required: [
          "label",
          "modelId",
          "requestsPerMonth",
          "inputTokens",
          "outputTokens",
          "taskType",
          "quality",
          "cachedPrefixShare",
          "batchableShare",
          "alreadyCaching",
          "alreadyBatching",
          "inferred",
        ],
      },
    },
  },
  required: ["lines"],
} as const;

const intakeLineSchema = z.object({
  ...workloadLineSchema.shape,
  id: z.optional(z.string()),
  label: z.string(),
  // Unknown names are dropped rather than failing the whole answer: it is only a hint.
  inferred: z.array(z.string()),
});

const intakeResponseSchema = z.object({
  lines: z.array(intakeLineSchema).check(z.minLength(1), z.maxLength(LIMITS.maxLines)),
});

export interface IntakeLine {
  line: WorkloadLine;
  inferred: InferableField[];
}

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: "invalid_json" | "schema_mismatch"; detail: string };

/**
 * Turn the model's raw text into workload lines, or say exactly why we couldn't.
 * Anything that fails here sends the user to the manual form; nothing is guessed.
 */
export function parseIntakeResponse(raw: string): IntakeResult {
  let data: unknown;
  try {
    // Some models wrap JSON in a markdown fence even when asked not to.
    data = JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    return { ok: false, reason: "invalid_json", detail: "The model did not return valid JSON." };
  }

  const parsed = intakeResponseSchema.safeParse(data);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, reason: "schema_mismatch", detail: `${first.path.join(".")}: ${first.message}` };
  }

  return {
    ok: true,
    lines: parsed.data.lines.map(({ inferred, id: _ignored, ...fields }) => ({
      line: newLine({ ...fields, label: fields.label.slice(0, LIMITS.maxLabelLength) }),
      inferred: [...new Set(inferred)].filter((f): f is InferableField => (INFERABLE_FIELDS as readonly string[]).includes(f)),
    })),
  };
}
