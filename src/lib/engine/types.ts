import type { ModelPrice } from "../pricing/types";

export const TASK_TYPES = [
  "chat",
  "extraction",
  "summarisation",
  "codegen",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_NEEDS = ["frontier", "good", "cheapest"] as const;
/** frontier = must stay frontier, good = good enough is fine, cheapest = cheapest that works */
export type QualityNeed = (typeof QUALITY_NEEDS)[number];

/** 1 = frontier, 2 = strong, 3 = basic but capable. A model missing from a task isn't suitable for it. */
export type Tier = 1 | 2 | 3;
export type TierMap = Readonly<Record<TaskType, Readonly<Record<string, Tier>>>>;

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  quality: QualityNeed;
  /** 0–1: share of each prompt that is the same every time (system prompt, shared context). */
  cachedPrefixShare: number;
  /** 0–1: share of requests that could wait up to 24 hours. */
  batchableShare: number;
  /** Already using prompt caching / batch today? Then those savings aren't new. */
  alreadyCaching: boolean;
  alreadyBatching: boolean;
}

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

/** Levers are applied in this order. See ARCHITECTURE.md for why. */
export const LEVER_ORDER: readonly Lever[] = ["downgrade", "routing", "caching", "batch", "committed"];

export interface LeverStep {
  lever: Lever;
  /** Monthly cost after this lever is applied. */
  costAfter: number;
  /** Monthly saving from this lever alone, on top of the levers before it. Never negative. */
  saving: number;
}

export interface ModelOption {
  model: ModelPrice;
  tier: Tier;
  /** Monthly cost on this model with caching and batch applied where possible (no routing, no Meterline discount). */
  monthlyCost: number;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPrice;
  currentCost: number;
  recommendedModel: ModelPrice;
  /** null when routing doesn't apply to this line. */
  routing: { model: ModelPrice; share: number } | null;
  steps: LeverStep[];
  /** Monthly cost after every lever except the Meterline discount. */
  optimisedCost: number;
  /** Monthly cost including the Meterline committed-capacity discount. */
  withMeterlineCost: number;
  reason: string;
  options: ModelOption[];
}

export type Verdict = "big-savings" | "some-savings" | "already-efficient";

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  withMeterlineMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsByLever: Record<Lever, number>;
  verdict: Verdict;
}
