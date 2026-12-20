import { ImageResponse } from "next/og";
import { MODELS } from "@/lib/pricing/models";

export const alt = "TokenTrim: find out what your LLM bill should cost";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#14213d";
const BRAND = "#0b7a6b";
const MUTED = "#5b6478";
const PAPER = "#f6f5f1";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, padding: 72, color: INK }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ width: 40, height: 6, background: BRAND, borderRadius: 3 }} />
            <div style={{ width: 28, height: 6, background: BRAND, borderRadius: 3 }} />
            <div style={{ width: 16, height: 6, background: BRAND, borderRadius: 3 }} />
          </div>
          TokenTrim
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, letterSpacing: -2, lineHeight: 1.05 }}>{"You're probably overpaying for your LLM API."}</div>
          <div style={{ fontSize: 36, color: MUTED }}>{`Cheaper models, caching and batch pricing, priced across ${MODELS.length} models from 6 providers.`}</div>
        </div>
        <div style={{ fontSize: 28, color: BRAND }}>Free · every price sourced · no sign-up</div>
      </div>
    ),
    size,
  );
}
