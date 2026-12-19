import { NextResponse } from "next/server";
import { buildReportEmail } from "@/lib/leads/email";
import { isLikelyBot, parseLead } from "@/lib/leads/schema";
import { sendEmail, siteUrl } from "@/lib/server/email";
import { withinRateLimit } from "@/lib/server/guards";
import { getReport } from "@/lib/server/reports";
import { getSupabase } from "@/lib/server/supabase";

/**
 * POST { email, company?, role?, spendBand?, kind, reportId? } → { saved, emailed }
 * Stored separately from reports so a shared report link never reveals who made it.
 */
export async function POST(request: Request) {
  const parsed = parseLead(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ reason: "bad_request", detail: parsed.error }, { status: 400 });
  const lead = parsed.lead;

  // Pretend success to bots so they don't learn to adapt.
  if (isLikelyBot(lead)) return NextResponse.json({ saved: true, emailed: false });

  if (!(await withinRateLimit("leads", request.headers))) return NextResponse.json({ reason: "rate_limited" }, { status: 429 });

  const db = getSupabase();
  if (!db) return NextResponse.json({ reason: "unavailable" }, { status: 503 });

  const report = lead.reportId ? await getReport(lead.reportId) : null;
  const { error } = await db.from("leads").insert({
    report_id: report?.id ?? null,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand ?? null,
    kind: lead.kind,
    monthly_savings: report?.result.monthlySavings ?? null,
  });
  if (error) {
    console.error("lead insert failed", error.message);
    return NextResponse.json({ reason: "unavailable" }, { status: 503 });
  }

  const emailed = report ? await sendEmail(lead.email, buildReportEmail(report.result, `${siteUrl(request)}/r/${report.id}`, lead.kind)) : false;
  return NextResponse.json({ saved: true, emailed }, { status: 201 });
}
