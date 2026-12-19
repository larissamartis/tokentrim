import { NextResponse } from "next/server";
import { withinRateLimit } from "@/lib/server/guards";
import { saveReport } from "@/lib/server/reports";
import { parseWorkload } from "@/lib/workload/schema";

/** POST { lines } → { id }. Saves a report so it can be shared at /r/<id>. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { lines?: unknown } | null;
  const parsed = parseWorkload(body?.lines);
  if (!parsed.ok) return NextResponse.json({ reason: "bad_request", detail: parsed.errors[0] }, { status: 400 });

  if (!(await withinRateLimit("reports", request.headers))) return NextResponse.json({ reason: "rate_limited" }, { status: 429 });

  const report = await saveReport(parsed.lines);
  if (!report) return NextResponse.json({ reason: "unavailable" }, { status: 503 });
  return NextResponse.json({ id: report.id }, { status: 201 });
}
