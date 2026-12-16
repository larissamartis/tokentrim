import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "./models";
import type { Provider } from "./types";

const REQUIRED_PROVIDERS: Provider[] = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"];

describe("price table", () => {
  it("has no duplicate model ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers all six providers with a flagship and a small model", () => {
    for (const p of REQUIRED_PROVIDERS) {
      const classes = MODELS.filter((m) => m.provider === p).map((m) => m.sizeClass);
      expect(classes, p).toContain("flagship");
      expect(classes, p).toContain("small");
    }
  });

  it("has a positive input and output price for every model", () => {
    for (const m of MODELS) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0);
      expect(m.outputPerM, m.id).toBeGreaterThan(0);
    }
  });

  it("never prices a cache read above the normal input price", () => {
    for (const m of MODELS) {
      if (!m.cache) continue;
      expect(m.cache.readPerM, m.id).toBeLessThan(m.inputPerM);
      // Writes are never free: at least the normal input price.
      expect(m.cache.writePerM, m.id).toBeGreaterThanOrEqual(m.inputPerM);
    }
  });

  it("keeps batch discounts between 0 and 1", () => {
    for (const m of MODELS) {
      if (m.batchDiscount === null) continue;
      expect(m.batchDiscount, m.id).toBeGreaterThan(0);
      expect(m.batchDiscount, m.id).toBeLessThan(1);
    }
  });

  it("links every price to an https source with a check date", () => {
    for (const m of MODELS) {
      expect(m.sourceUrl, m.id).toMatch(/^https:\/\//);
      expect(m.checked, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("looks models up by id", () => {
    expect(getModel("claude-sonnet-5-5")?.name).toBe("Claude Sonnet 5.5");
    expect(getModel("not-a-model")).toBeUndefined();
  });
});
