import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "./schema";

const goodLine = {
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 300,
  taskType: "chat",
  quality: "good",
  cachedPrefixShare: 0.7,
  batchableShare: 0,
  alreadyCaching: false,
  alreadyBatching: false,
  inferred: ["inputTokens", "outputTokens", "cachedPrefixShare"],
};

describe("parseIntakeResponse", () => {
  it("turns valid model output into workload lines and keeps the inferred markers", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [goodLine] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].line.modelId).toBe("gpt-6.3-astra");
    expect(r.lines[0].line.id).toMatch(/^line-/);
    expect(r.lines[0].inferred).toEqual(["inputTokens", "outputTokens", "cachedPrefixShare"]);
  });

  it("accepts JSON wrapped in a markdown code fence", () => {
    const r = parseIntakeResponse("```json\n" + JSON.stringify({ lines: [goodLine] }) + "\n```");
    expect(r.ok).toBe(true);
  });

  it("rejects text that isn't JSON", () => {
    const r = parseIntakeResponse("Sure! Here is your workload: a support bot on GPT.");
    expect(r).toMatchObject({ ok: false, reason: "invalid_json" });
  });

  it("rejects a model id that isn't in our price table instead of guessing", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, modelId: "gpt-4" }] }));
    expect(r).toMatchObject({ ok: false, reason: "schema_mismatch" });
    if (!r.ok) expect(r.detail).toMatch(/modelId/);
  });

  it("rejects out-of-range numbers and missing fields", () => {
    expect(parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, cachedPrefixShare: 70 }] })).ok).toBe(false);
    expect(parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, requestsPerMonth: 0 }] })).ok).toBe(false);
    const { taskType: _drop, ...missing } = goodLine;
    expect(parseIntakeResponse(JSON.stringify({ lines: [missing] })).ok).toBe(false);
  });

  it("drops unknown names from the inferred list instead of rejecting the answer", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, inferred: ["inputTokens", "price", "inputTokens"] }] }));
    expect(r.ok && r.lines[0].inferred).toEqual(["inputTokens"]);
  });

  it("still rejects a task type outside our list, since the schema sent to the model no longer enforces it", () => {
    expect(parseIntakeResponse(JSON.stringify({ lines: [{ ...goodLine, taskType: "translation" }] })).ok).toBe(false);
  });

  it("rejects an empty list of lines", () => {
    expect(parseIntakeResponse(JSON.stringify({ lines: [] })).ok).toBe(false);
  });
});
