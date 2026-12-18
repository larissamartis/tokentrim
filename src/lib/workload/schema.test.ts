import { describe, expect, it } from "vitest";
import { newLine, parseWorkload } from "./schema";

describe("workload schema", () => {
  it("accepts a valid workload", () => {
    const r = parseWorkload([newLine(), newLine({ taskType: "extraction" })]);
    expect(r.ok).toBe(true);
  });

  it("rejects a model that isn't in the price table", () => {
    const r = parseWorkload([newLine({ modelId: "gpt-4" })]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]).toMatch(/modelId/);
  });

  it("rejects shares outside 0–1 and non-positive volumes", () => {
    expect(parseWorkload([newLine({ cachedPrefixShare: 1.5 })]).ok).toBe(false);
    expect(parseWorkload([newLine({ requestsPerMonth: 0 })]).ok).toBe(false);
    expect(parseWorkload([newLine({ inputTokens: -5 })]).ok).toBe(false);
  });

  it("rejects an empty workload and unknown shapes", () => {
    expect(parseWorkload([]).ok).toBe(false);
    expect(parseWorkload("not a workload").ok).toBe(false);
    expect(parseWorkload([{ modelId: "gpt-6-luna" }]).ok).toBe(false);
  });
});
