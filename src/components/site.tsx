export const REPO = "https://github.com/larissamartis/tokentrim";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 7h16M4 12h11M4 17h6" />
      </svg>
      TokenTrim
    </span>
  );
}

export function SiteFooter() {
  return (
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
  );
}
