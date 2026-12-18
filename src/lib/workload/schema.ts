import { z } from "zod";
import { MODELS } from "../pricing/models";
import { QUALITY_NEEDS, TASK_TYPES, type WorkloadLine } from "../engine/types";

/**
 * One schema for every way a workload enters the app: the form, saved browser state,
 * the AI intake and the API. If it isn't valid here, the engine never sees it.
 */

const MODEL_IDS = new Set(MODELS.map((m) => m.id));

export const LIMITS = {
  maxLines: 10,
  maxRequestsPerMonth: 1_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxLabelLength: 60,
} as const;

const share = z.number().min(0).max(1);

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().max(LIMITS.maxLabelLength),
  modelId: z.string().refine((id) => MODEL_IDS.has(id), { message: "Pick a model from the list" }),
  requestsPerMonth: z.number().int().min(1).max(LIMITS.maxRequestsPerMonth),
  inputTokens: z.number().int().min(1).max(LIMITS.maxTokensPerRequest),
  outputTokens: z.number().int().min(1).max(LIMITS.maxTokensPerRequest),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_NEEDS),
  cachedPrefixShare: share,
  batchableShare: share,
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
}) satisfies z.ZodType<WorkloadLine>;

export const workloadSchema = z.array(workloadLineSchema).min(1).max(LIMITS.maxLines);

export type ParseResult = { ok: true; lines: WorkloadLine[] } | { ok: false; errors: string[] };

export function parseWorkload(raw: unknown): ParseResult {
  const result = workloadSchema.safeParse(raw);
  if (result.success) return { ok: true, lines: result.data };
  return {
    ok: false,
    errors: result.error.issues.map((i) => `${i.path.join(".") || "workload"}: ${i.message}`),
  };
}

let counter = 0;
function newId(): string {
  counter += 1;
  return `line-${Date.now().toString(36)}-${counter}`;
}

/** A sensible starting line, so the form is never empty. */
export function newLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: newId(),
    label: "",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 50_000,
    inputTokens: 2000,
    outputTokens: 400,
    taskType: "chat",
    quality: "good",
    cachedPrefixShare: 0.5,
    batchableShare: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    ...overrides,
  };
}
