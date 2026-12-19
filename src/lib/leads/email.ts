import type { WorkloadResult } from "../engine/types";
import { usd } from "../format";
import { LEVER_LABEL } from "../labels";
import type { LeadKind } from "./schema";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Builds the email sent after someone asks for their report. Plain text and simple HTML. */
export function buildReportEmail(result: WorkloadResult, reportUrl: string, kind: LeadKind) {
  const topLevers = (Object.entries(result.savingsByLever) as [keyof typeof LEVER_LABEL, number][])
    .filter(([lever, usdSaved]) => lever !== "committed" && usdSaved >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([lever, usdSaved]) => `${LEVER_LABEL[lever]}: ${usd(usdSaved)}/month`);

  const subject =
    result.verdict === "already-efficient"
      ? "Your LLM setup is already lean (TokenTrim report)"
      : `You could save ${usd(result.annualSavings)}/year on LLM costs`;

  const next =
    kind === "call"
      ? "Thanks for asking about Meterline. Someone from the team will reply to this email within one working day to set up a 20-minute call."
      : kind === "price_alert"
        ? "We'll email you if a price change would save you more than $50 a month. Nothing else."
        : "Tip: test any model switch on 100–200 real requests before moving all your traffic.";

  const lines = [
    `Today: ${usd(result.currentMonthly)}/month`,
    `After changes: ${usd(result.optimisedMonthly)}/month`,
    `Savings: ${usd(result.monthlySavings)}/month (${usd(result.annualSavings)}/year)`,
    ...(topLevers.length ? ["", "Biggest wins:", ...topLevers.map((l) => `- ${l}`)] : []),
    "",
    `Full report: ${reportUrl}`,
    "",
    next,
    "",
    "TokenTrim, a free tool from Meterline. Reply to this email to stop any further messages.",
  ];
  const text = lines.join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#14213d">${lines
    .map((l) => (l === "" ? "<br>" : `<div>${escapeHtml(l).replace(escapeHtml(reportUrl), `<a href="${escapeHtml(reportUrl)}">${escapeHtml(reportUrl)}</a>`)}</div>`))
    .join("")}</div>`;

  return { subject, text, html };
}
