"use client";

import { useId, useState, type ReactNode } from "react";

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: ReactNode; error?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink shadow-xs outline-none transition focus:border-brand focus:ring-3 focus:ring-brand/15 aria-invalid:border-red-400";

/**
 * A number box that lets you clear it and type freely. It keeps its own text while
 * you type and only hands a number to the form when the text is a valid number.
 */
export function NumberField({
  label,
  hint,
  value,
  onChange,
  min = 1,
  error,
  suffix,
}: {
  label: string;
  hint?: ReactNode;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  error?: string;
  suffix?: string;
}) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);
  // If the value changes from outside (e.g. the AI intake fills it), show the new value.
  if (value !== lastValue) {
    setLastValue(value);
    if (Number(text.replace(/,/g, "")) !== value) setText(String(value));
  }
  const parsed = Number(text.replace(/,/g, ""));
  const localError = text.trim() === "" || !Number.isFinite(parsed) ? "Enter a number" : parsed < min ? `Must be at least ${min}` : undefined;

  return (
    <Field label={label} hint={hint} error={localError ?? error} htmlFor={id}>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          className={`${inputClass} font-mono tabular-nums ${suffix ? "pr-14" : ""}`}
          value={text}
          aria-invalid={Boolean(localError ?? error)}
          onChange={(e) => {
            const next = e.target.value;
            setText(next);
            const n = Math.round(Number(next.replace(/,/g, "")));
            if (next.trim() !== "" && Number.isFinite(n) && n >= min) {
              setLastValue(n);
              onChange(n);
            }
          }}
        />
        {suffix ? <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted">{suffix}</span> : null}
      </div>
    </Field>
  );
}

export function PercentSlider({ label, hint, value, onChange }: { label: string; hint?: ReactNode; value: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(value * 100)}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="h-2 w-full cursor-pointer accent-brand"
        />
        <output htmlFor={id} className="w-12 text-right font-mono text-sm tabular-nums text-ink">
          {Math.round(value * 100)}%
        </output>
      </div>
    </Field>
  );
}
