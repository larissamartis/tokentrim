import { MODELS } from "@/lib/pricing/models";
import { REPO } from "./site";

/** Same questions and answers as LANDING_COPY.md. Keep the two in step. */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "Is my data stored?",
    a: "The form stays in your browser until you choose to save or share a report. A saved report stores your workload numbers and results, never your email or company. If you leave your email, it's stored separately and used only for what you asked for. If you use the plain-English box, that text goes to Google's Gemini API to fill in the form; we don't keep it, but Google may use free-tier inputs to improve its services, so leave out customer data and secrets.",
  },
  {
    q: "How accurate is this?",
    a: `The maths is plain code, not AI, using published list prices for ${MODELS.length} models, each linked to the provider's pricing page with the date we checked it. The estimate is only as good as your inputs, and routing savings rely on a stated assumption about how many requests are simple. Treat it as a well-sourced starting point, and test any switch on 100–200 of your real requests first.`,
  },
  {
    q: "Why should I trust a cheaper model to be good enough?",
    a: "We only recommend models in the quality tier you choose, per task, and each tier placement is backed by a public benchmark, leaderboard or provider doc, with any judgement calls written down. Benchmarks describe averages, not your edge cases, which is why every recommendation tells you to test on your messiest real inputs before switching.",
  },
  {
    q: "Who's behind this, and does anyone pay you to recommend models?",
    a: "TokenTrim is built for Meterline, which sells discounted LLM capacity. No model provider pays us. Recommendations come from prices and quality tiers only, and Meterline's discount is always shown separately, never mixed into your headline savings.",
  },
  {
    q: "What if I'm already efficient?",
    a: "Then we'll say so. If we find less than $50 a month of savings, the report tells you your setup is lean and offers an alert for when prices change, instead of inventing a bigger number.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl px-5 pb-16">
      <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-ink">
        Questions
      </h2>
      <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
              {q}
              <span aria-hidden className="text-muted transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        Every price and tier source is in the{" "}
        <a href={`${REPO}/blob/main/PRICING_SOURCES.md`} className="underline hover:text-ink">
          open-source repo
        </a>
        .
      </p>
    </section>
  );
}
