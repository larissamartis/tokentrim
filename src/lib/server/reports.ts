import "server-only";
import { randomBytes } from "node:crypto";
import { optimiseWorkload } from "../engine/engine";
import type { WorkloadLine, WorkloadResult } from "../engine/types";
import { MODELS } from "../pricing/models";
import { TIERS } from "../tiers/tiers";
import { getSupabase } from "./supabase";

export interface StoredReport {
  id: string;
  lines: WorkloadLine[];
  result: WorkloadResult;
  createdAt: string;
}

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const REPORT_ID_PATTERN = /^[0-9A-Za-z]{10}$/;

/** 10 random base62 characters (~59 bits): short enough to share, too many to guess. */
export function newReportId(): string {
  const bytes = randomBytes(10);
  let id = "";
  for (const b of bytes) id += ALPHABET[b % 62];
  return id;
}

/**
 * The server recomputes the result from the lines instead of trusting numbers sent
 * by the browser, so a shared link always shows what our engine actually says.
 * The result is stored as a snapshot: if prices change later, an old link still shows
 * the numbers its owner saw.
 */
export async function saveReport(lines: WorkloadLine[]): Promise<StoredReport | null> {
  const db = getSupabase();
  if (!db) return null;
  const result = optimiseWorkload(lines, { models: MODELS, tiers: TIERS });
  const id = newReportId();
  const { data, error } = await db.from("reports").insert({ id, lines, result }).select("created_at").single();
  if (error) {
    console.error("saveReport failed", error.message);
    return null;
  }
  return { id, lines, result, createdAt: data.created_at };
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!REPORT_ID_PATTERN.test(id)) return null;
  const db = getSupabase();
  if (!db) return null;
  const { data, error } = await db.from("reports").select("id, lines, result, created_at").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return { id: data.id, lines: data.lines, result: data.result, createdAt: data.created_at };
}
