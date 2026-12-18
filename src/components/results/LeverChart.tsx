import type { Lever } from "@/lib/engine/types";
import { usd } from "@/lib/format";
import { LEVER_LABEL } from "@/lib/labels";

const OWN_LEVERS: Lever[] = ["downgrade", "routing", "caching", "batch"];

/** Horizontal bars, one per lever. Plain HTML, so screen readers read label + value in order. */
export function LeverChart({ savingsByLever }: { savingsByLever: Record<Lever, number> }) {
  const max = Math.max(...OWN_LEVERS.map((l) => savingsByLever[l]), savingsByLever.committed, 1);

  return (
    <div>
      <h3 className="text-base font-semibold text-ink">Where the savings come from</h3>
      <p className="mt-1 text-sm text-muted">Monthly saving from each lever, applied in this order so nothing is counted twice.</p>
      <ul className="mt-5 space-y-4">
        {OWN_LEVERS.map((lever, i) => {
          const value = savingsByLever[lever];
          return (
            <li key={lever} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 sm:grid-cols-[9rem_1fr]">
              <span className="text-sm text-ink">
                <span className="mr-1.5 font-mono text-xs text-muted">{i + 1}</span>
                {LEVER_LABEL[lever].title}
              </span>
              <div className="flex items-center gap-3">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper">
                  <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(value / max) * 100}%` }} />
                </div>
                <span className="w-24 text-right font-mono text-sm tabular-nums text-ink">{value > 0 ? usd(value) : "—"}</span>
              </div>
            </li>
          );
        })}
        <li className="grid grid-cols-[7.5rem_1fr] items-center gap-3 border-t border-dashed border-line pt-4 sm:grid-cols-[9rem_1fr]">
          <span className="text-sm text-muted">
            <span className="mr-1.5 font-mono text-xs">5</span>
            {LEVER_LABEL.committed.title}
          </span>
          <div className="flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper">
              <div className="stripes h-full rounded-full bg-accent/70" style={{ width: `${(savingsByLever.committed / max) * 100}%` }} />
            </div>
            <span className="w-24 text-right font-mono text-sm tabular-nums text-muted">{usd(savingsByLever.committed)}</span>
          </div>
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted">Lever 5 is optional and not included in the headline savings.</p>
    </div>
  );
}
