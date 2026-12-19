import * as z from "zod/mini";
import { QUALITY_NEEDS, TASK_TYPES, type WorkloadLine } from "../engine/types";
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

/** JSON Schema sent to the model as its required output format. */
export const INTAKE_JSON_SCHEMA = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      minItems: 1,
      maxItems: LIMITS.maxLines,
      items: {
        type: "object",
        properties: {
          label: { type: "string", description: "Short name for this workload, max 60 characters" },
          modelId: { type: "string", enum: MODEL_IDS },
          requestsPerMonth: { type: "integer", minimum: 1 },
          inputTokens: { type: "integer", minimum: 1 },
          outputTokens: { type: "integer", minimum: 1 },
          taskType: { type: "string", enum: [...TASK_TYPES] },
          quality: { type: "string", enum: [...QUALITY_NEEDS] },
          cachedPrefixShare: { type: "number", minimum: 0, maximum: 1 },
          batchableShare: { type: "number", minimum: 0, maximum: 1 },
          alreadyCaching: { type: "boolean" },
          alreadyBatching: { type: "boolean" },
          inferred: { type: "array", items: { type: "string", enum: [...INFERABLE_FIELDS] } },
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
  inferred: z.array(z.enum(INFERABLE_FIELDS)),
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
      inferred: [...new Set(inferred)],
    })),
  };
}
