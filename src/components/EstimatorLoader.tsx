"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function Skeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading the estimator" className="space-y-4">
      <div className="h-[34rem] rounded-2xl border border-line bg-white" />
      <div className="ml-auto h-12 w-56 rounded-xl bg-line" />
    </div>
  );
}

/**
 * The form reads saved state from localStorage, which only exists in the browser,
 * so it renders client-side only (no flash of default values, no hydration mismatch).
 */
const Estimator = dynamic(() => import("./Estimator").then((m) => m.Estimator), { ssr: false, loading: Skeleton });

const INTERACTIONS = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;

/**
 * Build the form when the visitor heads towards it: when it scrolls into view, or on
 * their first interaction with the page. Rendering it costs a few hundred ms of main
 * thread on a mid-range phone, so we keep that out of the first paint.
 */
export function EstimatorLoader() {
  const [ready, setReady] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ready) return;
    const start = () => setReady(true);
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start());
    if (sentinel.current) observer.observe(sentinel.current);
    for (const type of INTERACTIONS) window.addEventListener(type, start, { once: true, passive: true });
    if (window.location.hash === "#estimate") start();
    return () => {
      observer.disconnect();
      for (const type of INTERACTIONS) window.removeEventListener(type, start);
    };
  }, [ready]);

  if (ready) return <Estimator />;
  return (
    <div className="relative">
      {/* Sits a little way into the placeholder, so a sliver of it peeking above the fold doesn't count. */}
      <div ref={sentinel} aria-hidden className="absolute inset-x-0 top-48 h-px" />
      <Skeleton />
    </div>
  );
}
