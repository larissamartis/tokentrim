import type { TaskType } from "./types";

/**
 * Every assumption the engine makes, in one place, so it can be read and argued with.
 * Each one is explained in ARCHITECTURE.md and shown on the results page.
 */

/** Meterline's committed-capacity discount: a flat 20% off list price (given in the brief). */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of a line's requests we assume are "easy" enough to route to a small model,
 * while the rest stay on the main model. Deliberately conservative. Extraction is 0
 * because those jobs are already moved to the cheapest suitable model by the downgrade
 * lever; agentic is low because one bad step breaks a whole multi-step run.
 */
export const ROUTABLE_SHARE: Readonly<Record<TaskType, number>> = {
  chat: 0.3,
  rag: 0.25,
  summarisation: 0.2,
  codegen: 0.15,
  agentic: 0.1,
  extraction: 0,
};

/**
 * Cache hit rate. A cache lives for minutes, so it only stays warm with steady traffic.
 * 10,000 requests/month is about one every 4–5 minutes, enough to keep a 5-minute cache warm.
 */
export const BUSY_LINE_REQUESTS = 10_000;
export const CACHE_HIT_RATE_BUSY = 0.9;
export const CACHE_HIT_RATE_QUIET = 0.5;

/** Verdict thresholds from the brief, in USD per month. */
export const BIG_SAVINGS_USD = 1000;
export const SMALL_SAVINGS_USD = 50;
