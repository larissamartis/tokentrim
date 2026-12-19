"use client";

import { useId } from "react";
import { QUALITY_NEEDS, TASK_TYPES, type WorkloadLine } from "@/lib/engine/types";
import { PROVIDER_LABEL, QUALITY_LABEL, TASK_LABEL } from "@/lib/labels";
import { MODELS } from "@/lib/pricing/models";
import type { Provider } from "@/lib/pricing/types";
import type { InferableField } from "@/lib/intake/schema";
import { Field, NumberField, PercentSlider, inputClass } from "./fields";

const PROVIDERS = Object.keys(PROVIDER_LABEL) as Provider[];

interface Props {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  errors: Partial<Record<keyof WorkloadLine, string>>;
  onChange: (patch: Partial<WorkloadLine>) => void;
  onRemove: () => void;
  /** Fields the AI estimated rather than read from the description. Cleared as the user edits them. */
  inferred?: readonly InferableField[];
}

const INFERRED_LABEL: Record<InferableField, string> = {
  modelId: "model",
  requestsPerMonth: "requests per month",
  inputTokens: "input tokens",
  outputTokens: "output tokens",
  taskType: "what it does",
  quality: "quality",
  cachedPrefixShare: "repeated part of each prompt",
  batchableShare: "requests that can wait",
};

export function WorkloadLineCard({ line, index, canRemove, errors, onChange, onRemove, inferred = [] }: Props) {
  const id = useId();
  const title = line.label.trim() || `Workload ${index + 1}`;

  return (
    <fieldset className="rounded-2xl border border-line bg-white p-5 shadow-xs sm:p-6">
      <legend className="sr-only">{title}</legend>
      {inferred.length > 0 ? (
        <p className="mb-4 rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm text-accent-ink">
          <span className="font-semibold">AI estimated:</span> {inferred.map((f) => INFERRED_LABEL[f]).join(", ")}. Check these against your real numbers.
        </p>
      ) : null}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-7 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-semibold text-brand-ink">{index + 1}</span>
          <input
            aria-label={`Name for workload ${index + 1}`}
            className="min-w-0 border-b border-transparent bg-transparent text-lg font-semibold text-ink outline-none placeholder:text-muted/70 focus:border-brand"
            placeholder={`Workload ${index + 1} (e.g. support bot)`}
            value={line.label}
            maxLength={60}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </div>
        {canRemove ? (
          <button type="button" onClick={onRemove} className="rounded-md px-2 py-1 text-sm text-muted transition hover:bg-red-50 hover:text-red-700">
            Remove<span className="sr-only"> {title}</span>
          </button>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Model you use now" htmlFor={`${id}-model`} error={errors.modelId}>
          <select id={`${id}-model`} className={inputClass} value={line.modelId} onChange={(e) => onChange({ modelId: e.target.value })}>
            {PROVIDERS.map((p) => (
              <optgroup key={p} label={PROVIDER_LABEL[p]}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>

        <Field label="What it does" htmlFor={`${id}-task`}>
          <select id={`${id}-task`} className={inputClass} value={line.taskType} onChange={(e) => onChange({ taskType: e.target.value as WorkloadLine["taskType"] })}>
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {TASK_LABEL[t]}
              </option>
            ))}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">Quality you need</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {QUALITY_NEEDS.map((q) => (
                <label
                  key={q}
                  className="flex cursor-pointer flex-col rounded-lg border border-line px-3 py-2.5 transition has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:ring-3 has-focus-visible:ring-brand/20"
                >
                  <input type="radio" className="sr-only" name={`${id}-quality`} value={q} checked={line.quality === q} onChange={() => onChange({ quality: q })} />
                  <span className="text-sm font-medium text-ink">{QUALITY_LABEL[q].title}</span>
                  <span className="text-xs text-muted">{QUALITY_LABEL[q].hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <NumberField label="Requests per month" value={line.requestsPerMonth} onChange={(n) => onChange({ requestsPerMonth: n })} error={errors.requestsPerMonth} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Input tokens" suffix="/ req" value={line.inputTokens} onChange={(n) => onChange({ inputTokens: n })} error={errors.inputTokens} hint="~750 words ≈ 1,000 tokens" />
          <NumberField label="Output tokens" suffix="/ req" value={line.outputTokens} onChange={(n) => onChange({ outputTokens: n })} error={errors.outputTokens} />
        </div>

        <PercentSlider
          label="Repeated part of each prompt"
          hint="System prompt or shared context that's identical every time. This is what caching makes cheaper."
          value={line.cachedPrefixShare}
          onChange={(n) => onChange({ cachedPrefixShare: n })}
        />
        <PercentSlider
          label="Requests that can wait up to 24h"
          hint="Nightly jobs, bulk tagging, reports. Most providers charge half for these through their batch API."
          value={line.batchableShare}
          onChange={(n) => onChange({ batchableShare: n })}
        />

        <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" className="size-4 accent-brand" checked={line.alreadyCaching} onChange={(e) => onChange({ alreadyCaching: e.target.checked })} />
            Already using prompt caching
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" className="size-4 accent-brand" checked={line.alreadyBatching} onChange={(e) => onChange({ alreadyBatching: e.target.checked })} />
            Already using batch pricing
          </label>
        </div>
      </div>
    </fieldset>
  );
}
