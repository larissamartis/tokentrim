import { describe, expect, it } from "vitest";
import { MODELS } from "../pricing/models";
import { TASK_TYPES } from "../engine/types";
import { TIERS } from "./tiers";

describe("tier map", () => {
  it("only places models that exist in the price table", () => {
    const ids = new Set(MODELS.map((m) => m.id));
    for (const task of TASK_TYPES) {
      for (const id of Object.keys(TIERS[task])) expect(ids.has(id), `${task}: ${id}`).toBe(true);
    }
  });

  it("has at least one model in every tier for every task, so no quality need is a dead end", () => {
    for (const task of TASK_TYPES) {
      const tiers = new Set(Object.values(TIERS[task]));
      expect([...tiers].sort(), task).toEqual([1, 2, 3]);
    }
  });
});
