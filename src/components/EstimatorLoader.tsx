"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the estimator" className="space-y-4">
      <div className="h-[34rem] animate-pulse rounded-2xl border border-line bg-white" />
      <div className="ml-auto h-12 w-56 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

/**
 * The form reads saved state from localStorage, which only exists in the browser,
 * so it renders client-side only (no flash of default values, no hydration mismatch).
 */
const Estimator = dynamic(() => import("./Estimator").then((m) => m.Estimator), { ssr: false, loading: Skeleton });

/**
 * Mount the estimator once the browser is idle after first paint, so loading the
 * form and price table doesn't compete with the hero for the main thread.
 */
export function EstimatorLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 200);
    return () => clearTimeout(id);
  }, []);

  return ready ? <Estimator /> : <Skeleton />;
}
