import type { LineResult } from "@/lib/engine/types";
import { count, percent, usd } from "@/lib/format";
import { LEVER_LABEL, PROVIDER_LABEL, TASK_LABEL, TIER_LABEL } from "@/lib/labels";

export function LineResultCard({ result, index }: { result: LineResult; index: number }) {
  const { line, currentModel, recommendedModel, routing } = result;
  const saving = result.currentCost - result.optimisedCost;
  const switched = recommendedModel.id !== currentModel.id;
  const title = line.label.trim() || `Workload ${index + 1}`;
  const usedLevers = result.steps.filter((s) => s.lever !== "committed" && s.saving > 0);

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-xs sm:p-6">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        <p className="text-sm text-muted">
          {TASK_LABEL[line.taskType]} · {count(line.requestsPerMonth)} requests/mo
        </p>
      </header>

      <div className="mt-4 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto]">
        <div className="rounded-xl bg-paper p-3">
          <p className="text-xs text-muted">Today</p>
          <p className="font-medium text-ink">{currentModel.name}</p>
          <p className="font-mono text-sm tabular-nums text-muted">{usd(result.currentCost)}/mo</p>
        </div>
        <span aria-hidden className="hidden text-xl text-muted sm:block">→</span>
        <div className="rounded-xl bg-brand-soft p-3">
          <p className="text-xs text-brand-ink">Recommended</p>
          <p className="font-medium text-ink">{switched ? recommendedModel.name : `Stay on ${currentModel.name}`}</p>
          <p className="font-mono text-sm tabular-nums text-brand-ink">{usd(result.optimisedCost)}/mo</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-muted">You save</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-ink">{usd(saving)}</p>
          <p className="text-xs text-muted">{result.currentCost > 0 ? percent(saving / result.currentCost) : "0%"} less</p>
        </div>
      </div>

      <p className="mt-4 text-[15px] text-ink">{result.reason}</p>

      {usedLevers.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Levers used">
          {usedLevers.map((s) => (
            <li key={s.lever} className="rounded-full border border-line px-2.5 py-1 text-xs text-ink">
              {LEVER_LABEL[s.lever].title} <span className="font-mono text-muted">−{usd(s.saving)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {routing ? (
        <p className="mt-3 text-sm text-muted">
          Routing assumes about {percent(routing.share)} of these requests are simple enough for {routing.model.name}. That split is our estimate for{" "}
          {TASK_LABEL[line.taskType].toLowerCase()}; check it against your own traffic.
        </p>
      ) : null}
      {switched && recommendedModel.note ? <p className="mt-2 text-sm text-amber-800">Note on {recommendedModel.name}: {recommendedModel.note}</p> : null}

      {result.options.length > 0 ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="mb-2 text-left text-sm font-medium text-ink">Top options at your quality bar</caption>
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Model</th>
                <th scope="col" className="py-2 pr-3 font-medium">Quality</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Per month</th>
                <th scope="col" className="py-2 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody>
              {result.options.map((o) => (
                <tr key={o.model.id} className="border-b border-line/60 align-top last:border-0">
                  <td className="py-2.5 pr-3">
                    <span className="font-medium text-ink">{o.model.name}</span>
                    <span className="block text-xs text-muted">{PROVIDER_LABEL[o.model.provider]}</span>
                  </td>
                  <td className="py-2.5 pr-3 text-ink">{TIER_LABEL[o.tier]}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-ink">{usd(o.monthlyCost)}</td>
                  <td className="py-2.5 text-muted">{o.tradeOff}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">Option prices include caching and batch where they apply, but not routing.</p>
        </div>
      ) : null}

      {switched ? (
        <p className="mt-4 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink">
          Before switching, run 100–200 of your real requests through both models, including your messiest ones. Benchmarks describe averages, not your edge cases.
        </p>
      ) : null}
    </article>
  );
}
