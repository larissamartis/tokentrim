import { EstimatorLoader } from "@/components/EstimatorLoader";

const REPO = "https://github.com/larissamartis/tokentrim";

function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 7h16M4 12h11M4 17h6" />
      </svg>
      TokenTrim
    </span>
  );
}

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-5 text-sm text-muted">
          <a href="#how" className="hover:text-ink">
            How it works
          </a>
          <a href={`${REPO}/blob/main/PRICING_SOURCES.md`} className="hover:text-ink">
            Sources
          </a>
        </nav>
      </header>

      <main id="main" className="flex-1">
        <section className="mx-auto max-w-5xl px-5 pb-10 pt-8 sm:pt-14">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden />
            Prices from 19 models across 6 providers, checked Dec 2026
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-6xl">You&apos;re probably overpaying for your LLM API.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">
            Describe your workload and see which cheaper models, caching and batch pricing would cut your bill, with a source for every number. Free, no sign-up.
          </p>
          <a href="#estimate" className="mt-8 inline-flex rounded-xl bg-brand px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-brand-ink">
            Check my LLM bill
          </a>
        </section>

        <section id="estimate" aria-labelledby="estimate-heading" className="scroll-mt-4 border-t border-line bg-paper/60">
          <div className="mx-auto max-w-5xl px-5 py-12">
            <h2 id="estimate-heading" className="text-2xl font-semibold tracking-tight text-ink">
              Your workload
            </h2>
            <p className="mb-6 mt-1 text-muted">Add one line per use: your chatbot, a nightly job, a coding agent. Rough numbers are fine.</p>
            <EstimatorLoader />
          </div>
        </section>

        <section id="how" aria-labelledby="how-heading" className="mx-auto max-w-5xl px-5 py-14">
          <h2 id="how-heading" className="text-2xl font-semibold tracking-tight text-ink">
            How it works
          </h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              ["Same quality bar", "We only suggest models that public benchmarks place at or above the quality you need for that task."],
              ["Real prices", "Every price comes from the provider's official pricing page, with the link and the date we checked it."],
              ["No double-counting", "Levers are applied in order, each on what's left, so the savings add up to a number you can trust."],
            ].map(([title, body], i) => (
              <li key={title} className="rounded-2xl border border-line bg-white p-5">
                <span className="font-mono text-sm text-brand">0{i + 1}</span>
                <h3 className="mt-2 font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between">
          <p>
            Built for Meterline, which sells discounted LLM capacity. Recommendations never depend on any provider deal, and Meterline&apos;s discount is always shown separately.
          </p>
          <a href={REPO} className="shrink-0 hover:text-ink">
            Open source on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
