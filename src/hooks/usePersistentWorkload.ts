"use client";

import { useEffect, useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { newLine, parseWorkload } from "@/lib/workload/schema";

const STORAGE_KEY = "tokentrim:workload:v1";

/**
 * Read what was saved last time. Anything that no longer passes the schema
 * (an old version, a removed model, hand-edited storage) is dropped, not trusted.
 * Only call this in the browser: the component using it is rendered client-side only.
 */
function loadSaved(): WorkloadLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseWorkload(JSON.parse(raw));
      if (parsed.ok) return parsed.lines;
    }
  } catch {
    // Private mode or corrupt JSON: start fresh.
  }
  return [newLine({ label: "Support chatbot" })];
}

/** Form state that survives a page reload. Saves even while some fields are invalid. */
export function usePersistentWorkload() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadSaved);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage full or blocked: the form still works, it just won't survive a reload.
    }
  }, [lines]);

  return [lines, setLines] as const;
}
