# Tests

50 tests across 8 files, run with Vitest. They run on every push and pull request in GitHub Actions (`.github/workflows/ci.yml`) along with lint and the type-check.

```bash
npm test          # run once
npm run test:watch
```

The tests cover the logic that decides what a user sees: prices, the cost engine, and everything that checks LLM output or user input. They don't cover React components or the API routes end to end; those were checked by hand against the deployed site (see "Checked by hand" below).

## Cost engine: `src/lib/engine/engine.test.ts` (16)

These use small made-up models with round prices, so every expected number can be checked by hand.

| Test | Why it matters |
|---|---|
| prices a line from per-token list prices | The base of every number shown. |
| skips caching when the repeated prefix is shorter than the provider minimum | Providers won't cache short prompts; claiming savings there would be false. |
| uses the better of cache or batch when the provider says they don't stack | Groq and Google don't combine the two discounts. |
| downgrades to the cheapest model whose tier meets the need | The core recommendation. |
| keeps a frontier-only task on a frontier model | Respects the user's quality need. |
| never recommends a more expensive model | A "saving" must never cost more. |
| **does not double-count: caching is valued on the recommended model, and lever savings add up exactly** | The brief's key correctness rule. Each lever is applied to what's left after the one before, and the per-lever savings sum exactly to the total. |
| routes the assumed easy share to a cheaper model and states the split | Routing is an assumption, so it must be visible. |
| only routes a frontier line to a strong (tier 1–2) model | Routing can't quietly drop quality. |
| claims no caching or batch savings the user already gets | No credit for what they already do. |
| applies the Meterline 20% discount last, to what's left | Keeps Meterline's offer separate from the honest savings. |
| lists up to three options, cheapest first, all meeting the quality need | The comparison table. |
| throws on an unknown model id instead of guessing | Fails loudly rather than inventing a price. |
| adds lines up and annualises savings | Headline numbers. |
| calls a setup with under $50/month of savings already efficient | The honest "you're already lean" message. |
| flags over $1,000/month of savings as big | When the Meterline call is offered. |

## Engine on real prices: `src/lib/engine/engine.real.test.ts` (3)

Runs the brief's own example (support bot + nightly ticket tagging) through the real price table: big savings with consistent lever maths, the support bot stays on a tier 1–2 chat model, and bulk tagging moves to a model ranked for extraction.

## LLM output validation: `src/lib/intake/schema.test.ts` (8)

The intake model's answer is never trusted. `parseIntakeResponse` is the gate between Gemini and the form.

- turns valid model output into workload lines and keeps the inferred markers
- accepts JSON wrapped in a markdown code fence
- rejects text that isn't JSON
- rejects a model id that isn't in our price table instead of guessing
- rejects out-of-range numbers and missing fields
- drops unknown names from the inferred list instead of rejecting the answer
- still rejects a task type outside our list, since the schema sent to the model no longer enforces it (see PROMPTS.md: Gemini refused a stricter schema)
- rejects an empty list of lines

## LLM call handling: `src/lib/intake/gemini.test.ts` (5)

- fences the user's description as data and asks for schema-shaped JSON (prompt-injection defence)
- reads the text from the last `model_output` step
- returns null for unexpected response shapes instead of throwing
- tries the next model when the first is overloaded (fetch is mocked to return 503, then success)
- does not retry a bad request, which another model wouldn't fix

## Leads and email: `src/lib/leads/leads.test.ts` (5)

- normalises the email and trims optional fields
- rejects a bad email, an unknown kind and a malformed report id
- flags submissions that fill the hidden bot-trap field
- the report email includes the numbers and the link in both text and HTML
- the email promises a reply only when someone asked for a call

## Data: `src/lib/pricing/models.test.ts` (7), `src/lib/tiers/tiers.test.ts` (2), `src/lib/workload/schema.test.ts` (4)

- Price table: no duplicate ids; all six providers have a flagship and a small model; positive prices; cache reads never above the input price; batch discounts between 0 and 1; every price has an https source and a check date; lookup by id.
- Tiers: every tiered model exists in the price table; every task has models in all three tiers, so no quality choice is a dead end.
- Workload schema (shared by the form, saved reports and the API): accepts a valid workload; rejects unknown models, shares outside 0–1, non-positive volumes and empty workloads.

## Checked by hand on the live site (19–20 Dec 2026)

- AI intake on the brief's example returns two correct lines in about 3 seconds; with no keys configured it shows the "not available" message and the form still works.
- Saving a report returns an id, and `/r/<id>` renders the report with Open Graph tags and a 1200×630 preview image.
- Rate limiting: the 6th intake call inside 10 minutes from one IP gets the "try again later" message.
- Mobile layout at 375px; PageSpeed Insights mobile scores (see README).

## Known gaps

- No component or end-to-end browser tests. With more time I'd add Playwright for the form → results → share flow.
- The report email depends on Resend; on the free plan it can only send to the account owner until a domain is verified.
