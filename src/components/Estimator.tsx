"use client";

import { useMemo, useRef, useState } from "react";
import { usePersistentWorkload } from "@/hooks/usePersistentWorkload";
import { optimiseWorkload } from "@/lib/engine/engine";
import type { WorkloadLine } from "@/lib/engine/types";
import { MODELS } from "@/lib/pricing/models";
import { TIERS } from "@/lib/tiers/tiers";
import type { InferableField } from "@/lib/intake/schema";
import { LIMITS, newLine, workloadLineSchema } from "@/lib/workload/schema";
import { PlainEnglishIntake } from "./PlainEnglishIntake";
import { ShareAndFollowUp } from "./ShareAndFollowUp";
import { Results } from "./results/Results";
import { WorkloadLineCard } from "./WorkloadLineCard";

const ENGINE = { models: MODELS, tiers: TIERS };

type LineErrors = Partial<Record<keyof WorkloadLine, string>>;

function validate(line: WorkloadLine): LineErrors {
  const r = workloadLineSchema.safeParse(line);
  if (r.success) return {};
  const errors: LineErrors = {};
  for (const issue of r.error.issues) {
    const key = issue.path[0] as keyof WorkloadLine;
    errors[key] ??= issue.message;
  }
  return errors;
}

export function Estimator() {
  const [lines, setLines] = usePersistentWorkload();
  const [showResults, setShowResults] = useState(false);
  // Which fields on each line the AI guessed. Editing a field clears its marker.
  const [inferred, setInferred] = useState<Record<string, InferableField[]>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const errors = useMemo(() => lines.map(validate), [lines]);
  const allValid = errors.every((e) => Object.keys(e).length === 0);
  // The engine is pure and fast, so once results are open they update live as you edit.
  const result = useMemo(() => (allValid ? optimiseWorkload(lines, ENGINE) : null), [lines, allValid]);

  const update = (id: string, patch: Partial<WorkloadLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setInferred((prev) => (prev[id] ? { ...prev, [id]: prev[id].filter((f) => !(f in patch)) } : prev));
  };

  return (
    <div className="space-y-10">
      <PlainEnglishIntake
        onApply={(found) => {
          setLines(found.map((f) => f.line));
          setInferred(Object.fromEntries(found.map((f) => [f.line.id, f.inferred])));
          setShowResults(false);
        }}
      />
      <form
        className="space-y-4"
        aria-label="Describe your LLM workload"
        onSubmit={(e) => {
          e.preventDefault();
          if (!allValid) return;
          setShowResults(true);
          requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
        }}
      >
        {lines.map((line, i) => (
          <WorkloadLineCard
            key={line.id}
            line={line}
            index={i}
            canRemove={lines.length > 1}
            errors={errors[i]}
            inferred={inferred[line.id]}
            onChange={(patch) => update(line.id, patch)}
            onRemove={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
          />
        ))}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={lines.length >= LIMITS.maxLines}
            onClick={() => setLines((prev) => [...prev, newLine({ label: "", taskType: "extraction", requestsPerMonth: 100_000, inputTokens: 800, outputTokens: 50, batchableShare: 1 })])}
            className="rounded-xl border border-dashed border-line px-4 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand-ink disabled:opacity-50"
          >
            + Add another workload
          </button>
          <button
            type="submit"
            disabled={!allValid}
            className="rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-brand-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {showResults ? "Update my report" : "Calculate my savings"}
          </button>
        </div>
        {!allValid ? <p className="text-right text-sm text-red-700">Fix the highlighted fields to see your report.</p> : null}
      </form>

      <div ref={resultsRef} className="scroll-mt-6" aria-live="polite">
        {showResults && result ? (
          <div className="space-y-6">
            <Results result={result} />
            <ShareAndFollowUp lines={lines} result={result} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
