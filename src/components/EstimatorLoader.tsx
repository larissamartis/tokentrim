"use client";

import dynamic from "next/dynamic";

/**
 * The form reads saved state from localStorage, which only exists in the browser.
 * Rendering it client-side only avoids a flash of default values and a hydration mismatch.
 * The hero above it is server-rendered, so the page still paints instantly.
 */
export const EstimatorLoader = dynamic(() => import("./Estimator").then((m) => m.Estimator), {
  ssr: false,
  loading: () => (
    <div aria-busy="true" aria-label="Loading the estimator" className="space-y-4">
      <div className="h-[34rem] animate-pulse rounded-2xl border border-line bg-white" />
      <div className="ml-auto h-12 w-56 animate-pulse rounded-xl bg-line" />
    </div>
  ),
});
