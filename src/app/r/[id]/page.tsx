import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Results } from "@/components/results/Results";
import { Logo, SiteFooter } from "@/components/site";
import { usd } from "@/lib/format";
import { loadReport } from "./data";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) return { title: "Report not found · TokenTrim", robots: { index: false } };
  const { currentMonthly, optimisedMonthly, annualSavings } = report.result;
  const title = `${usd(annualSavings)}/year in LLM savings · TokenTrim`;
  const description = `An LLM bill of ${usd(currentMonthly)}/month could be ${usd(optimisedMonthly)}/month with cheaper models, caching and batch pricing.`;
  return {
    title,
    description,
    // Shared reports are for the people a link is sent to, not for search engines.
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function ReportBody({ params }: { params: PageProps<"/r/[id]">["params"] }) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();

  const created = new Date(report.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <>
      <p className="mb-6 text-sm text-muted">
        Shared report, created {created} with prices checked Dec 2026. Numbers are a snapshot and won&apos;t change if prices do.
      </p>
      <Results result={report.result} />
    </>
  );
}

function ReportSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading the report" className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-line" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-line/70" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-line/50" />
    </div>
  );
}

export default function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="TokenTrim home">
          <Logo />
        </Link>
        <Link href="/#estimate" className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-ink">
          Check your own bill
        </Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-4">
        <Suspense fallback={<ReportSkeleton />}>
          <ReportBody params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
