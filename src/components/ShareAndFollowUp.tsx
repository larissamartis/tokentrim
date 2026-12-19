"use client";

import { useId, useState } from "react";
import type { WorkloadLine, WorkloadResult } from "@/lib/engine/types";
import { usd } from "@/lib/format";
import { SPEND_BANDS, type LeadKind } from "@/lib/leads/schema";
import { inputClass } from "./fields";

const COPY: Record<LeadKind, { title: string; body: string; button: string; done: string }> = {
  call: {
    title: "Want the extra savings without building the routing?",
    body: "Leave your email and Meterline will reply within one working day to set up a 20-minute call. You'll also get this report by email.",
    button: "Book a call",
    done: "Thanks. Meterline will email you within one working day.",
  },
  price_alert: {
    title: "Tell me when prices drop",
    body: "We'll email you once if a price change would save you more than $50 a month. Nothing else.",
    button: "Notify me",
    done: "Done. We'll only email you if a price change is worth it.",
  },
  report: {
    title: "Email me this report",
    body: "Get the numbers and a link to this report, to forward to whoever signs off on changes.",
    button: "Email it to me",
    done: "Sent. Check your inbox (and spam, just in case).",
  },
};

function kindFor(result: WorkloadResult): LeadKind {
  if (result.verdict === "big-savings") return "call";
  if (result.verdict === "already-efficient") return "price_alert";
  return "report";
}

export function ShareAndFollowUp({ lines, result }: { lines: WorkloadLine[]; result: WorkloadResult }) {
  const id = useId();
  const kind = kindFor(result);
  const copy = COPY[kind];

  // A saved report belongs to the exact inputs it was made from. Edit the form and you get a new link.
  const inputsKey = JSON.stringify(lines);
  const [saved, setSaved] = useState<{ key: string; id: string } | null>(null);
  const reportId = saved?.key === inputsKey ? saved.id : null;
  const [saving, setSaving] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState("");
  const [leadState, setLeadState] = useState<{ kind: "idle" | "sending" | "done" } | { kind: "error"; message: string }>({ kind: "idle" });

  const shareUrl = reportId && typeof window !== "undefined" ? `${window.location.origin}/r/${reportId}` : null;

  async function ensureSaved(): Promise<string | null> {
    if (reportId) return reportId;
    setSaving(true);
    setShareError(null);
    try {
      const res = await fetch("/api/reports", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.id) {
        setShareError(res.status === 429 ? "Too many saves in an hour. Try again later." : "Couldn't save the report right now. Try again in a minute.");
        return null;
      }
      setSaved({ key: inputsKey, id: body.id });
      return body.id as string;
    } catch {
      setShareError("Couldn't reach the server. Check your connection.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setLeadState({ kind: "sending" });
    const rid = await ensureSaved();
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, company: company || undefined, role: role || undefined, spendBand: spendBand || undefined, kind, reportId: rid ?? undefined, website }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLeadState({ kind: "error", message: body.detail ?? (res.status === 429 ? "Too many tries. Please wait a bit." : "Couldn't save that right now. Try again soon.") });
        return;
      }
      setLeadState({ kind: "done" });
    } catch {
      setLeadState({ kind: "error", message: "Couldn't reach the server. Check your connection." });
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section aria-labelledby={`${id}-share`} className="rounded-2xl border border-line bg-white p-5 shadow-xs sm:p-6">
        <h3 id={`${id}-share`} className="text-lg font-semibold text-ink">
          Share this report
        </h3>
        <p className="mt-1 text-sm text-muted">Get a link for your manager or finance team. It shows the numbers only, never your email or company.</p>
        {shareUrl ? (
          <div className="mt-4 flex gap-2">
            <input readOnly value={shareUrl} aria-label="Share link" className={`${inputClass} font-mono text-sm`} onFocus={(e) => e.currentTarget.select()} />
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="shrink-0 rounded-xl bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/85"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={ensureSaved}
            disabled={saving}
            className="mt-4 rounded-xl border border-ink px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : "Create share link"}
          </button>
        )}
        {shareError ? (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {shareError}
          </p>
        ) : null}
      </section>

      <section aria-labelledby={`${id}-lead`} className={`rounded-2xl p-5 shadow-xs sm:p-6 ${kind === "call" ? "border border-accent/40 bg-accent-soft" : "border border-line bg-white"}`}>
        <h3 id={`${id}-lead`} className="text-lg font-semibold text-ink">
          {copy.title}
        </h3>
        <p className="mt-1 text-sm text-ink/75">
          {copy.body}
          {kind === "call" ? ` Meterline could take another ${usd(result.savingsByLever.committed)}/month off.` : null}
        </p>

        {leadState.kind === "done" ? (
          <p role="status" className="mt-4 rounded-lg bg-white px-3 py-2 text-sm font-medium text-brand-ink">
            {copy.done}
          </p>
        ) : (
          <form onSubmit={submitLead} className="mt-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Work email"
                className={inputClass}
              />
              <button
                type="submit"
                disabled={leadState.kind === "sending"}
                className="shrink-0 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-50"
              >
                {leadState.kind === "sending" ? "Sending…" : copy.button}
              </button>
            </div>
            {kind !== "price_alert" ? (
              <details className="text-sm">
                <summary className="cursor-pointer text-muted hover:text-ink">Add company and role (optional)</summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <input value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} placeholder="Company" aria-label="Company" autoComplete="organization" className={inputClass} />
                  <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={80} placeholder="Your role" aria-label="Role" autoComplete="organization-title" className={inputClass} />
                  <select value={spendBand} onChange={(e) => setSpendBand(e.target.value)} aria-label="Monthly LLM spend" className={inputClass}>
                    <option value="">Monthly LLM spend</option>
                    {SPEND_BANDS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </details>
            ) : null}
            {/* Honeypot: hidden from people and screen readers. */}
            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" name="website" />
            {leadState.kind === "error" ? (
              <p role="alert" className="text-sm text-red-700">
                {leadState.message}
              </p>
            ) : null}
            <p className="text-xs text-muted">Used only for this. No newsletter, never sold. Meterline pays for TokenTrim and gets no commission from any model provider.</p>
          </form>
        )}
      </section>
    </div>
  );
}
