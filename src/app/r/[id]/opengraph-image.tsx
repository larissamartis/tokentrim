import { ImageResponse } from "next/og";
import { usd } from "@/lib/format";
import { loadReport } from "./data";

export const alt = "TokenTrim LLM savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#14213d";
const BRAND = "#0b7a6b";
const PAPER = "#f6f5f1";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await loadReport(id);
  const r = report?.result;
  const reduction = r && r.currentMonthly > 0 ? Math.round((r.monthlySavings / r.currentMonthly) * 100) : 0;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, padding: 72, color: INK, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ width: 40, height: 6, background: BRAND, borderRadius: 3 }} />
            <div style={{ width: 28, height: 6, background: BRAND, borderRadius: 3 }} />
            <div style={{ width: 16, height: 6, background: BRAND, borderRadius: 3 }} />
          </div>
          TokenTrim
        </div>

        {r ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 40, color: "#5b6478" }}>This team could save</div>
            {/* The image renderer needs one text node per element, so build each line as a single string. */}
            <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -4, color: BRAND }}>{`${usd(r.annualSavings)}/yr`}</div>
            <div style={{ fontSize: 40 }}>{`on LLM API costs: ${usd(r.currentMonthly)} to ${usd(r.optimisedMonthly)} a month (${reduction}% less)`}</div>
          </div>
        ) : (
          <div style={{ fontSize: 72, fontWeight: 800 }}>Are you overpaying for your LLM API?</div>
        )}

        <div style={{ fontSize: 28, color: "#5b6478" }}>Free LLM cost check · every price sourced · no sign-up</div>
      </div>
    ),
    size,
  );
}
