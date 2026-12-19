import "server-only";
import { createHash } from "node:crypto";
import { getSupabase } from "./supabase";

/**
 * Abuse protection shared by the API routes. Every limit is listed here so it's easy
 * to review; ARCHITECTURE.md explains what happens when each one is hit.
 */
export const LIMITS = {
  intake: [
    { limit: 5, windowSeconds: 10 * 60 },
    { limit: 20, windowSeconds: 24 * 60 * 60 },
  ],
  reports: [{ limit: 30, windowSeconds: 60 * 60 }],
  leads: [{ limit: 5, windowSeconds: 60 * 60 }],
} as const;

/**
 * Worst-case cost of one intake call, reserved against the daily cap before calling.
 * ~2,500 input tokens (prompt + 2,000-char description) and 2,000 output tokens
 * (our cap, thinking included) at Gemini 3.8 Flash's 2027 price of $1.50 / $7.50 per 1M
 * ≈ $0.019. If it's overloaded we retry once on Flash-Lite ($0.30 / $2.50) ≈ $0.006,
 * so the worst case is ≈ $0.025. We reserve $0.03.
 */
export const INTAKE_RESERVE_USD = 0.03;

/** Hard daily cap on the LLM key. The brief's ceiling is $5; we default far below it. */
export function dailyCapUsd(): number {
  const fromEnv = Number(process.env.LLM_DAILY_CAP_USD);
  return Number.isFinite(fromEnv) && fromEnv > 0 ? Math.min(fromEnv, 5) : 1;
}

/** The caller's IP, hashed so we never store raw IP addresses. */
export function clientKey(headers: Headers): string {
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? "tokentrim";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

// Fallback for local development without a database. Per-instance only.
const memory = new Map<string, { start: number; count: number }>();

async function hit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db.rpc("hit_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
    // If the limiter itself fails, refuse rather than run unprotected.
    if (error) {
      console.error("rate limiter failed", error.code, error.message);
      return false;
    }
    return data === true;
  }
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/** True if this caller is within every window for the route. */
export async function withinRateLimit(route: keyof typeof LIMITS, headers: Headers): Promise<boolean> {
  const who = clientKey(headers);
  for (const { limit, windowSeconds } of LIMITS[route]) {
    if (!(await hit(`${route}:${windowSeconds}:${who}`, limit, windowSeconds))) return false;
  }
  return true;
}

/**
 * Reserve today's budget for one LLM call. Without a database there is no shared
 * counter, so the AI intake is switched off rather than run uncapped.
 */
export async function reserveLlmSpend(usd: number): Promise<"ok" | "cap_reached" | "no_database"> {
  const db = getSupabase();
  if (!db) return "no_database";
  const { data, error } = await db.rpc("reserve_llm_spend", { p_usd: usd, p_cap: dailyCapUsd() });
  if (error) {
    console.error("spend reservation failed", error.code, error.message);
    return "cap_reached";
  }
  return data === true ? "ok" : "cap_reached";
}
