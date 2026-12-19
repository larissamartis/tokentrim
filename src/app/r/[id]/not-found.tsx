import Link from "next/link";

export default function ReportNotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-2xl font-semibold text-ink">We couldn&apos;t find that report</h1>
      <p className="mt-2 text-muted">The link may be mistyped. Reports aren&apos;t deleted, so check it was copied in full.</p>
      <Link href="/#estimate" className="mt-6 inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-ink">
        Make your own report
      </Link>
    </div>
  );
}
