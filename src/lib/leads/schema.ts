import * as z from "zod/mini";

export const LEAD_KINDS = ["report", "call", "price_alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export const SPEND_BANDS = ["Under $1k/mo", "$1k–10k/mo", "$10k–50k/mo", "Over $50k/mo"] as const;

const optionalText = (max: number) =>
  z.optional(z.pipe(z.string(), z.transform((s) => s.trim()))).check(
    z.refine((s) => s === undefined || s.length <= max, `Keep this under ${max} characters`),
  );

export const leadSchema = z.object({
  email: z.pipe(
    z.string(),
    z.transform((s) => s.trim().toLowerCase()),
  ).check(z.refine((s) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s), "Enter a valid email address")),
  company: optionalText(120),
  role: optionalText(80),
  spendBand: z.optional(z.enum(SPEND_BANDS)),
  kind: z.enum(LEAD_KINDS),
  reportId: z.optional(z.string().check(z.regex(/^[0-9A-Za-z]{10}$/))),
  // Hidden field. People leave it empty; simple bots fill every input.
  website: z.optional(z.string()),
});

export type LeadInput = z.infer<typeof leadSchema>;

export function parseLead(raw: unknown): { ok: true; lead: LeadInput } | { ok: false; error: string } {
  const r = leadSchema.safeParse(raw);
  if (!r.success) return { ok: false, error: r.error.issues[0]?.message ?? "Invalid details" };
  return { ok: true, lead: r.data };
}

export function isLikelyBot(lead: LeadInput): boolean {
  return Boolean(lead.website && lead.website.trim() !== "");
}
