import { describe, expect, it } from "vitest";
import { optimiseWorkload } from "../engine/engine";
import { MODELS } from "../pricing/models";
import { TIERS } from "../tiers/tiers";
import { newLine } from "../workload/schema";
import { buildReportEmail } from "./email";
import { isLikelyBot, parseLead } from "./schema";

describe("parseLead", () => {
  it("normalises the email and trims optional fields", () => {
    const r = parseLead({ email: "  Priya@Example.COM ", company: "  Acme  ", kind: "report" });
    expect(r).toEqual({ ok: true, lead: { email: "priya@example.com", company: "Acme", kind: "report" } });
  });

  it("rejects a bad email, an unknown kind and a malformed report id", () => {
    expect(parseLead({ email: "not-an-email", kind: "report" }).ok).toBe(false);
    expect(parseLead({ email: "a@b.co", kind: "newsletter" }).ok).toBe(false);
    expect(parseLead({ email: "a@b.co", kind: "report", reportId: "../../etc" }).ok).toBe(false);
  });

  it("flags submissions that fill the hidden field", () => {
    const r = parseLead({ email: "a@b.co", kind: "report", website: "http://spam" });
    expect(r.ok && isLikelyBot(r.lead)).toBe(true);
  });
});

describe("buildReportEmail", () => {
  const result = optimiseWorkload([newLine({ label: "Bot <script>" })], { models: MODELS, tiers: TIERS });

  it("includes the numbers and the report link in both versions", () => {
    const email = buildReportEmail(result, "https://example.com/r/AbCdEf1234", "report");
    expect(email.text).toContain("https://example.com/r/AbCdEf1234");
    expect(email.html).toContain('href="https://example.com/r/AbCdEf1234"');
    expect(email.subject).toMatch(/save|lean/);
  });

  it("promises a reply only when someone asked for a call", () => {
    expect(buildReportEmail(result, "https://x.co/r/a", "call").text).toContain("20-minute call");
    expect(buildReportEmail(result, "https://x.co/r/a", "report").text).not.toContain("call");
  });
});
