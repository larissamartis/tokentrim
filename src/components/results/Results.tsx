import type { WorkloadResult } from "@/lib/engine/types";
import { percent, usd } from "@/lib/format";
import { COMMITTED_DISCOUNT, ROUTABLE_SHARE } from "@/lib/engine/assumptions";
import { LeverChart } from "./LeverChart";
import { LineResultCard } from "./LineResultCard";

function Stat({ label, value, sub, strong }: { label: string; value: string; sub?: string; strong?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ${strong ? "bg-ink text-white" : "border border-line bg-white"}`}>
      <p className={`text-sm ${strong ? "text-white/70" : "text-muted"}`}>{label}</p>
      <p className={`mt-1 font-mono font-semibold tabular-nums tracking-tight ${strong ? "text-4xl sm:text-5xl" : "text-3xl text-ink"}`}>{value}</p>
      {sub ? <p className={`mt-1 text-sm ${strong ? "text-brand-soft" : "text-muted"}`}>{sub}</p> : null}
    </div>
  );
}

export function Results({ result }: { result: WorkloadResult }) {
  const reduction = result.currentMonthly > 0 ? result.monthlySavings / result.currentMonthly : 0;

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <h2 id="results-heading" className="text-2xl font-semibold tracking-tight text-ink">
        Your savings report
      </h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="You spend today" value={`${usd(result.currentMonthly)}`} sub="per month" />
        <Stat label="You could spend" value={`${usd(result.optimisedMonthly)}`} sub={`per month · ${percent(reduction)} less`} />
        <Stat label="You'd save per year" value={usd(result.annualSavings)} sub={`${usd(result.monthlySavings)} a month`} strong />
      </div>

      {result.verdict === "big-savings" ? (
        <div className="rounded-2xl border border-accent/40 bg-accent-soft p-5 sm:p-6">
          <p className="text-sm font-medium text-accent-ink">There&apos;s more on the table</p>
          <p className="mt-1 text-lg font-semibold text-ink">
            With Meterline&apos;s committed capacity you&apos;d pay {usd(result.withMeterlineMonthly)}/month, another {usd(result.savingsByLever.committed)} off.
          </p>
          <p className="mt-2 text-sm text-ink/80">
            Meterline sells discounted capacity on these same models and routes each request to the cheapest one that can handle it, so you get the routing above without building it.
          </p>
        </div>
      ) : null}

      {result.verdict === "already-efficient" ? (
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <p className="text-lg font-semibold text-ink">Good news: your setup is already lean.</p>
          <p className="mt-1 text-[15px] text-muted">
            We found {usd(result.monthlySavings)}/month in savings. That&apos;s probably not worth a migration, and we&apos;d rather tell you that than invent a bigger number. Prices change often, though.
          </p>
        </div>
      ) : null}

      <div className="rounded-2xl border border-line bg-white p-5 shadow-xs sm:p-6">
        <LeverChart savingsByLever={result.savingsByLever} />
      </div>

      <div className="space-y-4">
        {result.lines.map((r, i) => (
          <LineResultCard key={r.line.id} result={r} index={i} />
        ))}
      </div>

      <details className="rounded-2xl border border-line bg-white p-5 text-sm text-ink sm:p-6">
        <summary className="cursor-pointer font-medium">How we calculated this</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
          <li>Prices come from each provider&apos;s official pricing page, checked 16 Dec 2026. Every figure and link is in PRICING_SOURCES.md on GitHub.</li>
          <li>A model is only recommended if public benchmarks place it in a quality tier that meets your requirement for that task (MODEL_TIERS.md).</li>
          <li>Levers are applied in order (cheaper model → routing → caching → batch), each on the cost left by the one before, so savings are never counted twice.</li>
          <li>
            Routing assumes this share of requests is simple enough for a small model: chat {percent(ROUTABLE_SHARE.chat)}, RAG {percent(ROUTABLE_SHARE.rag)}, summarisation {percent(ROUTABLE_SHARE.summarisation)}, code{" "}
            {percent(ROUTABLE_SHARE.codegen)}, agentic {percent(ROUTABLE_SHARE.agentic)}.
          </li>
          <li>Caching assumes a 90% cache hit rate at 10,000+ requests a month and 50% below that, and charges cache writes on every miss.</li>
          <li>Meterline&apos;s committed-capacity discount is a flat {percent(COMMITTED_DISCOUNT)} off list price, shown separately and never included in the headline savings.</li>
        </ul>
      </details>
    </section>
  );
}
