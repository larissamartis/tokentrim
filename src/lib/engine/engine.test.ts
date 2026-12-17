import { describe, expect, it } from "vitest";
import type { ModelPrice } from "../pricing/types";
import { lineCost, optimiseLine, optimiseWorkload, type EngineContext } from "./engine";
import type { TierMap, WorkloadLine } from "./types";

// Made-up models with round prices so every expected number can be checked by hand.
const base = { checked: "2026-12-17", sourceUrl: "https://example.com/pricing" } as const;

const BIG: ModelPrice = {
  ...base,
  id: "big",
  provider: "openai",
  name: "Big",
  sizeClass: "flagship",
  inputPerM: 10,
  outputPerM: 30,
  cache: { readPerM: 1, writePerM: 12.5, minPrefixTokens: 1024 },
  batchDiscount: 0.5,
  batchStacksWithCache: true,
};
const MID: ModelPrice = {
  ...base,
  id: "mid",
  provider: "openai",
  name: "Mid",
  sizeClass: "mid",
  inputPerM: 2,
  outputPerM: 6,
  cache: { readPerM: 0.2, writePerM: 2.5, minPrefixTokens: 1024 },
  batchDiscount: 0.5,
  batchStacksWithCache: true,
};
const SMALL: ModelPrice = {
  ...base,
  id: "small",
  provider: "openai",
  name: "Small",
  sizeClass: "small",
  inputPerM: 0.2,
  outputPerM: 0.6,
  cache: { readPerM: 0.02, writePerM: 0.25, minPrefixTokens: 1024 },
  batchDiscount: 0.5,
  batchStacksWithCache: true,
};
const OTHER: ModelPrice = {
  ...base,
  id: "other",
  provider: "mistral",
  name: "Other",
  sizeClass: "small",
  inputPerM: 0.5,
  outputPerM: 1,
  cache: null,
  batchDiscount: null,
  batchStacksWithCache: false,
};
const NOSTACK: ModelPrice = {
  ...base,
  id: "nostack",
  provider: "groq",
  name: "No-stack",
  sizeClass: "mid",
  inputPerM: 1,
  outputPerM: 1,
  cache: { readPerM: 0.5, writePerM: 1, minPrefixTokens: null },
  batchDiscount: 0.5,
  batchStacksWithCache: false,
};

const TIERS: TierMap = {
  chat: { big: 1, mid: 2, small: 3 },
  extraction: { big: 1, mid: 1, small: 2, other: 2 },
  summarisation: { big: 1 },
  codegen: { big: 1, mid: 2 },
  rag: { big: 1, nostack: 2 },
  agentic: { big: 1 },
};

const ctx: EngineContext = { models: [BIG, MID, SMALL, OTHER, NOSTACK], tiers: TIERS };

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    label: "Test line",
    modelId: "big",
    requestsPerMonth: 1000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: "chat",
    quality: "frontier",
    cachedPrefixShare: 0,
    batchableShare: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    ...overrides,
  };
}

const sumSavings = (r: ReturnType<typeof optimiseLine>) => r.steps.reduce((s, x) => s + x.saving, 0);

describe("lineCost", () => {
  it("prices a line from per-token list prices", () => {
    // 1000 × (1000 × $10 + 500 × $30) / 1M = $25
    expect(lineCost(BIG, line(), 1000, { caching: false, batching: false })).toBeCloseTo(25, 6);
  });

  it("skips caching when the repeated prefix is shorter than the provider minimum", () => {
    // 50% of 1000 tokens = 500-token prefix, below BIG's 1024 minimum
    const l = line({ cachedPrefixShare: 0.5 });
    expect(lineCost(BIG, l, 1000, { caching: true, batching: false })).toBeCloseTo(25, 6);
  });

  it("uses the better of cache or batch when the provider says they don't stack", () => {
    // NOSTACK: 2000 in (all prefix), 0 out. Cached: 0.9×0.5 + 0.1×1 = $0.55/M; batch: $0.50/M.
    const l = line({ modelId: "nostack", inputTokens: 2000, outputTokens: 0, cachedPrefixShare: 1, batchableShare: 1, requestsPerMonth: 10_000 });
    const cost = lineCost(NOSTACK, l, 10_000, { caching: true, batching: true });
    expect(cost).toBeCloseTo((10_000 * 2000 * 0.5) / 1e6, 6);
  });
});

describe("optimiseLine", () => {
  it("downgrades to the cheapest model whose tier meets the need", () => {
    const r = optimiseLine(line({ taskType: "extraction", quality: "good" }), ctx);
    expect(r.recommendedModel.id).toBe("small");
  });

  it("keeps a frontier-only task on a frontier model", () => {
    const r = optimiseLine(line({ taskType: "agentic", quality: "frontier" }), ctx);
    expect(r.recommendedModel.id).toBe("big");
    expect(r.steps.find((s) => s.lever === "downgrade")?.saving).toBe(0);
  });

  it("never recommends a more expensive model", () => {
    const r = optimiseLine(line({ modelId: "small", quality: "frontier" }), ctx);
    expect(r.recommendedModel.id).toBe("small");
    expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost);
  });

  it("does not double-count: caching is valued on the recommended model, and lever savings add up exactly", () => {
    const l = line({
      taskType: "extraction",
      quality: "good",
      inputTokens: 4000,
      cachedPrefixShare: 0.5,
      requestsPerMonth: 20_000,
    });
    const r = optimiseLine(l, ctx);
    expect(r.recommendedModel.id).toBe("small");

    const cachingSaving = r.steps.find((s) => s.lever === "caching")!.saving;
    const onSmall = lineCost(SMALL, l, 20_000, { caching: false, batching: false }) - lineCost(SMALL, l, 20_000, { caching: true, batching: false });
    const onBig = lineCost(BIG, l, 20_000, { caching: false, batching: false }) - lineCost(BIG, l, 20_000, { caching: true, batching: false });
    expect(cachingSaving).toBeCloseTo(onSmall, 6);
    expect(cachingSaving).toBeLessThan(onBig / 10);

    expect(sumSavings(r)).toBeCloseTo(r.currentCost - r.withMeterlineCost, 6);
  });

  it("routes the assumed easy share to a cheaper model and states the split", () => {
    const r = optimiseLine(line({ taskType: "chat", quality: "good" }), ctx);
    expect(r.recommendedModel.id).toBe("mid");
    expect(r.routing).toEqual({ model: SMALL, share: 0.3 });
    const expected = 0.7 * lineCost(MID, line(), 1000, { caching: false, batching: false }) + 0.3 * lineCost(SMALL, line(), 1000, { caching: false, batching: false });
    expect(r.steps.find((s) => s.lever === "routing")!.costAfter).toBeCloseTo(expected, 6);
  });

  it("only routes a frontier line to a strong (tier 1–2) model", () => {
    const r = optimiseLine(line({ taskType: "chat", quality: "frontier" }), ctx);
    expect(r.routing?.model.id).toBe("mid");
  });

  it("claims no caching or batch savings the user already gets", () => {
    const r = optimiseLine(
      line({ quality: "frontier", taskType: "agentic", inputTokens: 4000, cachedPrefixShare: 0.5, batchableShare: 0.5, alreadyCaching: true, alreadyBatching: true }),
      ctx,
    );
    expect(r.steps.find((s) => s.lever === "caching")!.saving).toBe(0);
    expect(r.steps.find((s) => s.lever === "batch")!.saving).toBe(0);
  });

  it("applies the Meterline 20% discount last, to what's left", () => {
    const r = optimiseLine(line({ taskType: "agentic" }), ctx);
    expect(r.withMeterlineCost).toBeCloseTo(r.optimisedCost * 0.8, 6);
  });

  it("lists up to three options, cheapest first, all meeting the quality need", () => {
    const r = optimiseLine(line({ taskType: "extraction", quality: "good" }), ctx);
    expect(r.options.map((o) => o.model.id)).toEqual(["small", "other", "mid"]);
    expect(r.options.every((o) => o.tier <= 2)).toBe(true);
  });

  it("throws on an unknown model id instead of guessing", () => {
    expect(() => optimiseLine(line({ modelId: "nope" }), ctx)).toThrow(/Unknown model/);
  });
});

describe("optimiseWorkload", () => {
  it("adds lines up and annualises savings", () => {
    const r = optimiseWorkload([line({ id: "a", taskType: "extraction", quality: "good" }), line({ id: "b", taskType: "agentic" })], ctx);
    expect(r.currentMonthly).toBeCloseTo(r.lines[0].currentCost + r.lines[1].currentCost, 6);
    expect(r.annualSavings).toBeCloseTo(r.monthlySavings * 12, 6);
    const leverTotal = Object.values(r.savingsByLever).reduce((a, b) => a + b, 0);
    expect(leverTotal).toBeCloseTo(r.currentMonthly - r.withMeterlineMonthly, 6);
  });

  it("calls a setup with under $50/month of savings already efficient", () => {
    const r = optimiseWorkload([line({ taskType: "agentic" })], ctx);
    expect(r.monthlySavings).toBeLessThan(50);
    expect(r.verdict).toBe("already-efficient");
  });

  it("flags over $1,000/month of savings as big", () => {
    const r = optimiseWorkload([line({ taskType: "extraction", quality: "cheapest", requestsPerMonth: 200_000 })], ctx);
    expect(r.monthlySavings).toBeGreaterThan(1000);
    expect(r.verdict).toBe("big-savings");
  });
});
