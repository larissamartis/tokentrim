"use client";

import { useId, useState } from "react";
import { count } from "@/lib/format";
import { TASK_LABEL } from "@/lib/labels";
import { MAX_DESCRIPTION_CHARS, type IntakeLine } from "@/lib/intake/schema";
import { getModel } from "@/lib/pricing/models";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month with a long system prompt. We also tag around 200k support tickets every night.";

const ERROR_MESSAGE: Record<string, string> = {
  too_long: `That's over ${MAX_DESCRIPTION_CHARS.toLocaleString("en-IN")} characters. Shorten it a little.`,
  rate_limited: "You've used the AI box a lot in a short time. Try again in a few minutes, or use the form below.",
  daily_cap: "The AI box has hit today's free limit. The form below works the same way.",
  ai_disabled: "The AI box isn't available right now. The form below works the same way.",
  timeout: "The AI took too long to answer. Try again, or use the form below.",
  upstream: "The AI service had a problem. Try again, or use the form below.",
  invalid_output: "The AI's answer didn't make sense, so we threw it away rather than guess. Try rewording, or use the form below.",
};

type State = { kind: "idle" } | { kind: "loading" } | { kind: "review"; lines: IntakeLine[] } | { kind: "error"; message: string };

export function PlainEnglishIntake({ onApply }: { onApply: (lines: IntakeLine[]) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description: text }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState({ kind: "error", message: ERROR_MESSAGE[body.reason] ?? ERROR_MESSAGE.upstream });
        return;
      }
      setState({ kind: "review", lines: body.lines });
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server. Check your connection, or use the form below." });
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-xs sm:p-6">
      <label htmlFor={`${id}-text`} className="text-base font-semibold text-ink">
        Describe it in plain English <span className="font-normal text-muted">(optional)</span>
      </label>
      <p className="mt-1 text-sm text-muted">We&apos;ll fill in the form for you. You can check and change every number before calculating.</p>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_DESCRIPTION_CHARS}
        rows={3}
        placeholder={EXAMPLE}
        className="mt-3 w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink shadow-xs outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-3 focus:ring-brand/15"
      />
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${id}-privacy`} className="text-xs text-muted sm:max-w-md">
          What you type goes to Google&apos;s Gemini API to fill in the form. We don&apos;t store it, but Google may use free-tier inputs to improve its services, so leave out customer data and secrets.
        </p>
        <div className="flex shrink-0 gap-2">
          {!text ? (
            <button type="button" onClick={() => setText(EXAMPLE)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand-ink hover:bg-brand-soft">
              Use example
            </button>
          ) : null}
          <button
            type="button"
            onClick={submit}
            aria-describedby={`${id}-privacy`}
            disabled={text.trim().length < 10 || state.kind === "loading"}
            className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {state.kind === "loading" ? "Reading…" : "Fill the form for me"}
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {state.kind === "error" ? (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {state.message}
          </p>
        ) : null}

        {state.kind === "review" ? (
          <div className="mt-4 rounded-xl border border-brand/30 bg-brand-soft/40 p-4">
            <p className="text-sm font-semibold text-ink">
              We found {state.lines.length} workload{state.lines.length > 1 ? "s" : ""}:
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-ink">
              {state.lines.map(({ line, inferred }) => (
                <li key={line.id}>
                  <span className="font-medium">{line.label || TASK_LABEL[line.taskType]}</span>: {getModel(line.modelId)?.name ?? line.modelId}, {count(line.requestsPerMonth)} requests/month, ~
                  {count(line.inputTokens)} in / {count(line.outputTokens)} out tokens
                  {inferred.length ? <span className="text-accent-ink"> · {inferred.length} AI estimate{inferred.length > 1 ? "s" : ""}</span> : null}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onApply(state.lines);
                  setState({ kind: "idle" });
                }}
                className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-ink"
              >
                Put these in the form
              </button>
              <button type="button" onClick={() => setState({ kind: "idle" })} className="rounded-xl px-4 py-2 text-sm font-medium text-muted hover:text-ink">
                Discard
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">This replaces what&apos;s in the form now.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
