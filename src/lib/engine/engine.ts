import type { ModelPrice } from "../pricing/types";
import {
  BIG_SAVINGS_USD,
  BUSY_LINE_REQUESTS,
  CACHE_HIT_RATE_BUSY,
  CACHE_HIT_RATE_QUIET,
  COMMITTED_DISCOUNT,
  ROUTABLE_SHARE,
  SMALL_SAVINGS_USD,
} from "./assumptions";
import type {
  Lever,
  LeverStep,
  LineResult,
  ModelOption,
  QualityNeed,
  TaskType,
  Tier,
  TierMap,
  Verdict,
  WorkloadLine,
  WorkloadResult,
} from "./types";

/**
 * The cost engine. Pure functions, no I/O, no AI: the same input always gives the same report.
 *
 * Levers are applied one after another, each on the cost left by the previous one:
 *   1. downgrade  — pick the model first, because every later saving depends on which model you're on
 *   2. routing    — then split off the easy requests to a cheaper model
 *   3. caching    — priced on the models chosen above, never on the model being replaced
 *   4. batch      — after caching, because some providers don't let the two discounts stack
 *   5. committed  — Meterline's 20% comes last, as a percentage of whatever is left
 * A lever is only applied if it lowers the cost, so every step's saving is ≥ 0
 * and the savings add up exactly to (current − final). Nothing is counted twice.
 */

export interface EngineContext {
  models: readonly ModelPrice[];
  tiers: TierMap;
}

export interface PricingFlags {
  caching: boolean;
  batching: boolean;
}

const PER_M = 1_000_000;

const MAX_TIER: Record<QualityNeed, Tier> = { frontier: 1, good: 2, cheapest: 3 };

const TASK_LABEL: Record<TaskType, string> = {
  chat: "chat",
  extraction: "classification and extraction",
  summarisation: "summarisation",
  codegen: "code generation",
  rag: "RAG and Q&A",
  agentic: "agentic, multi-step work",
};

const TIER_LABEL: Record<Tier, string> = { 1: "Frontier", 2: "Strong", 3: "Basic" };

function cacheHitRate(line: WorkloadLine): number {
  return line.requestsPerMonth >= BUSY_LINE_REQUESTS ? CACHE_HIT_RATE_BUSY : CACHE_HIT_RATE_QUIET;
}

function canCache(model: ModelPrice, line: WorkloadLine): boolean {
  if (!model.cache || line.cachedPrefixShare <= 0) return false;
  const prefixTokens = line.inputTokens * line.cachedPrefixShare;
  return model.cache.minPrefixTokens === null || prefixTokens >= model.cache.minPrefixTokens;
}

/** Dollars per request for input tokens, with or without caching the repeated prefix. */
function inputCostPerRequest(model: ModelPrice, line: WorkloadLine, cached: boolean): number {
  if (!cached || !model.cache || !canCache(model, line)) {
    return (line.inputTokens * model.inputPerM) / PER_M;
  }
  const prefix = line.inputTokens * line.cachedPrefixShare;
  const fresh = line.inputTokens - prefix;
  const hit = cacheHitRate(line);
  const prefixPerM = hit * model.cache.readPerM + (1 - hit) * model.cache.writePerM;
  return (fresh * model.inputPerM + prefix * prefixPerM) / PER_M;
}

/**
 * Monthly cost of sending `requests` requests shaped like `line` to `model`.
 * Exported for tests and for the per-model comparison table.
 */
export function lineCost(model: ModelPrice, line: WorkloadLine, requests: number, flags: PricingFlags): number {
  const output = (line.outputTokens * model.outputPerM) / PER_M;
  const standard = inputCostPerRequest(model, line, flags.caching) + output;

  const discount = model.batchDiscount;
  if (!flags.batching || discount === null || line.batchableShare <= 0) {
    return requests * standard;
  }

  let batched: number;
  if (model.batchStacksWithCache) {
    batched = standard * (1 - discount);
  } else {
    // The provider won't combine the discounts, so a batched request gets whichever is cheaper.
    const batchOnly = (inputCostPerRequest(model, line, false) + output) * (1 - discount);
    batched = Math.min(batchOnly, standard);
  }
  const batchedRequests = requests * line.batchableShare;
  return batchedRequests * batched + (requests - batchedRequests) * standard;
}

function tierOf(tiers: TierMap, task: TaskType, modelId: string): Tier | undefined {
  return tiers[task][modelId];
}

function requireModel(ctx: EngineContext, id: string): ModelPrice {
  const model = ctx.models.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

function eligibleModels(ctx: EngineContext, task: TaskType, quality: QualityNeed): ModelPrice[] {
  const max = MAX_TIER[quality];
  return ctx.models.filter((m) => {
    const t = tierOf(ctx.tiers, task, m.id);
    return t !== undefined && t <= max;
  });
}

function cheapest(models: ModelPrice[], cost: (m: ModelPrice) => number): ModelPrice | undefined {
  let best: ModelPrice | undefined;
  let bestCost = Infinity;
  for (const m of models) {
    const c = cost(m);
    if (c < bestCost) {
      best = m;
      bestCost = c;
    }
  }
  return best;
}

interface Plan {
  main: ModelPrice;
  router: { model: ModelPrice; share: number } | null;
  flags: PricingFlags;
}

function planCost(plan: Plan, line: WorkloadLine): number {
  const n = line.requestsPerMonth;
  if (!plan.router) return lineCost(plan.main, line, n, plan.flags);
  const routed = n * plan.router.share;
  return lineCost(plan.main, line, n - routed, plan.flags) + lineCost(plan.router.model, line, routed, plan.flags);
}

function pickRouter(ctx: EngineContext, line: WorkloadLine, main: ModelPrice, flags: PricingFlags) {
  const share = ROUTABLE_SHARE[line.taskType];
  if (share <= 0) return null;
  // A "must stay frontier" line only sends easy requests to a strong model, never a basic one.
  const maxTier: Tier = line.quality === "frontier" ? 2 : 3;
  const candidates = ctx.models.filter((m) => {
    const t = tierOf(ctx.tiers, line.taskType, m.id);
    return m.id !== main.id && t !== undefined && t <= maxTier;
  });
  const perRequest = (m: ModelPrice) => lineCost(m, line, 1, flags);
  const model = cheapest(candidates, perRequest);
  if (!model || perRequest(model) >= perRequest(main)) return null;
  return { model, share };
}

function tradeOff(option: ModelPrice, tier: Tier, current: ModelPrice, task: TaskType): string {
  const switching =
    option.provider === current.provider
      ? "same provider, so only the model name changes"
      : "a different provider, so you need a new API key and should re-test your prompts";
  return `${TIER_LABEL[tier]} quality for ${TASK_LABEL[task]}; ${switching}.`;
}

function buildOptions(ctx: EngineContext, line: WorkloadLine, current: ModelPrice): ModelOption[] {
  const flags = { caching: true, batching: true };
  return eligibleModels(ctx, line.taskType, line.quality)
    .map((model) => ({
      model,
      tier: tierOf(ctx.tiers, line.taskType, model.id)!,
      monthlyCost: lineCost(model, line, line.requestsPerMonth, flags),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3)
    .map((o) => ({ ...o, tradeOff: tradeOff(o.model, o.tier, current, line.taskType) }));
}

const LEVER_REASON: Record<Lever, string> = {
  downgrade: "a cheaper model that meets your quality bar",
  routing: "routing easy requests to a smaller model",
  caching: "caching your repeated prompt prefix",
  batch: "sending work that can wait through the batch API",
  committed: "Meterline's committed-capacity discount",
};

function buildReason(r: Omit<LineResult, "reason" | "options">): string {
  const ownLevers = r.steps.filter((s) => s.lever !== "committed" && s.saving > 0);
  if (ownLevers.length === 0) {
    return `${r.currentModel.name} is already the cheapest option we can back for ${TASK_LABEL[r.line.taskType]} at your quality bar.`;
  }
  const biggest = ownLevers.reduce((a, b) => (b.saving > a.saving ? b : a));
  const pct = Math.round((1 - r.optimisedCost / r.currentCost) * 100);
  const move =
    r.recommendedModel.id !== r.currentModel.id ? `Move to ${r.recommendedModel.name}` : `Stay on ${r.currentModel.name}`;
  return `${move} and cut this line by ${pct}%, mostly from ${LEVER_REASON[biggest.lever]}.`;
}

export function optimiseLine(line: WorkloadLine, ctx: EngineContext): LineResult {
  const current = requireModel(ctx, line.modelId);
  const startFlags = { caching: line.alreadyCaching, batching: line.alreadyBatching };

  let plan: Plan = { main: current, router: null, flags: startFlags };
  const currentCost = planCost(plan, line);
  let cost = currentCost;
  const steps: LeverStep[] = [];

  /** Apply a lever only if it lowers the cost; record its saving either way. */
  const tryLever = (lever: Lever, next: Plan | null) => {
    const nextCost = next ? planCost(next, line) : cost;
    if (next && nextCost < cost) {
      steps.push({ lever, costAfter: nextCost, saving: cost - nextCost });
      plan = next;
      cost = nextCost;
    } else {
      steps.push({ lever, costAfter: cost, saving: 0 });
    }
  };

  // 1. Downgrade
  const target = cheapest(eligibleModels(ctx, line.taskType, line.quality), (m) =>
    lineCost(m, line, line.requestsPerMonth, startFlags),
  );
  tryLever("downgrade", target && target.id !== current.id ? { ...plan, main: target } : null);

  // 2. Routing
  const router = pickRouter(ctx, line, plan.main, plan.flags);
  tryLever("routing", router ? { ...plan, router } : null);

  // 3. Caching, 4. Batch
  tryLever("caching", plan.flags.caching ? null : { ...plan, flags: { ...plan.flags, caching: true } });
  tryLever("batch", plan.flags.batching ? null : { ...plan, flags: { ...plan.flags, batching: true } });

  // 5. Committed capacity (Meterline) — a flat percentage of what's left.
  const optimisedCost = cost;
  const withMeterlineCost = optimisedCost * (1 - COMMITTED_DISCOUNT);
  steps.push({ lever: "committed", costAfter: withMeterlineCost, saving: optimisedCost - withMeterlineCost });

  const partial = {
    line,
    currentModel: current,
    currentCost,
    recommendedModel: plan.main,
    routing: plan.router,
    steps,
    optimisedCost,
    withMeterlineCost,
  };
  return { ...partial, reason: buildReason(partial), options: buildOptions(ctx, line, current) };
}

function verdictFor(monthlySavings: number): Verdict {
  if (monthlySavings > BIG_SAVINGS_USD) return "big-savings";
  if (monthlySavings < SMALL_SAVINGS_USD) return "already-efficient";
  return "some-savings";
}

export function optimiseWorkload(lines: readonly WorkloadLine[], ctx: EngineContext): WorkloadResult {
  const results = lines.map((l) => optimiseLine(l, ctx));
  const sum = (f: (r: LineResult) => number) => results.reduce((s, r) => s + f(r), 0);

  const savingsByLever: Record<Lever, number> = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  for (const r of results) for (const s of r.steps) savingsByLever[s.lever] += s.saving;

  const currentMonthly = sum((r) => r.currentCost);
  const optimisedMonthly = sum((r) => r.optimisedCost);
  // Headline savings exclude the Meterline discount, so the free report stands on its own.
  const monthlySavings = currentMonthly - optimisedMonthly;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    withMeterlineMonthly: sum((r) => r.withMeterlineCost),
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsByLever,
    verdict: verdictFor(monthlySavings),
  };
}
