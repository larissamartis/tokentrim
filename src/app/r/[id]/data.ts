import "server-only";
import { cache } from "react";
import { getReport } from "@/lib/server/reports";

/** One database read per request, shared by the page, its metadata and its preview image. */
export const loadReport = cache(getReport);
