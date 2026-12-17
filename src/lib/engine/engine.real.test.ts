import { describe, expect, it } from "vitest";
import { MODELS } from "../pricing/models";
import { TIERS } from "../tiers/tiers";
import { optimiseWorkload } from "./engine";
import type { WorkloadLine } from "./types";

const ctx = { models: MODELS, tiers: TIERS };

// The example from the brief: "a support bot on GPT-4-class models, about 40k chats a month,
// long system prompt, and a nightly job that tags 200k tickets."
const supportBot: WorkloadLine = {
  id: "bot",
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 6000,
  outputTokens: 400,
  taskType: "chat",
  quality: "good",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
  alreadyCaching: false,
  alreadyBatching: false,
};
const tagging: WorkloadLine = {
  id: "tags",
  label: "Nightly ticket tagging",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 200_000 * 30,
  inputTokens: 800,
  outputTokens: 20,
  taskType: "extraction",
  quality: "cheapest",
  cachedPrefixShare: 0.5,
  batchableShare: 1,
  alreadyCaching: false,
  alreadyBatching: false,
};

describe("engine on real prices (brief example)", () => {
  const r = optimiseWorkload([supportBot, tagging], ctx);

  it("finds big savings and keeps the lever maths consistent", () => {
    expect(r.verdict).toBe("big-savings");
    expect(r.optimisedMonthly).toBeLessThan(r.currentMonthly);
    const leverTotal = Object.values(r.savingsByLever).reduce((a, b) => a + b, 0);
    expect(leverTotal).toBeCloseTo(r.currentMonthly - r.withMeterlineMonthly, 4);
  });

  it("keeps the support bot on a strong (tier 1–2) chat model", () => {
    const bot = r.lines[0];
    expect([1, 2]).toContain(TIERS.chat[bot.recommendedModel.id]);
  });

  it("moves bulk tagging to a model placed for extraction", () => {
    const tags = r.lines[1];
    expect(TIERS.extraction[tags.recommendedModel.id]).toBeDefined();
    expect(tags.recommendedModel.inputPerM).toBeLessThan(1);
  });
});
