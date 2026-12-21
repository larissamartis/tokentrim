# Architecture

TokenTrim is one Next.js app on Vercel. The important design choice: **all the maths runs in the browser, in plain TypeScript, with no AI.** The server only does the things a browser can't do safely: call the LLM with a secret key, save reports, store leads and send email.

## Diagram

```mermaid
flowchart LR
  U[User's browser]
  subgraph Browser
    F[Workload form<br/>saved in localStorage]
    E[Cost engine<br/>pure TypeScript]
    R[Results page]
  end
  subgraph Vercel["Vercel (Next.js server)"]
    I["/api/intake"]
    S["/api/reports"]
    L["/api/leads"]
    P["/r/[id] share page<br/>+ preview image"]
    G[Guards: rate limit,<br/>daily spend cap]
  end
  GM[Gemini API<br/>Flash-Lite, then Flash]
  DB[(Supabase Postgres<br/>reports, leads,<br/>rate_limits, llm_spend)]
  RS[Resend email]

  U --> F --> E --> R
  F -- plain-English text --> I
  I --> G --> DB
  I --> GM
  GM -- JSON --> I
  I -- validated lines --> F
  R -- workload lines --> S --> DB
  R -- email --> L --> DB
  L --> RS
  P --> DB
```

## How data flows

1. **Form → engine → results (no server).** The user fills in one line per workload. The form keeps it in `localStorage`, so a reload doesn't lose it, and checks it with the same zod schema the server uses. The engine (`src/lib/engine`) prices each line from the price table and applies five levers in a fixed order: downgrade, routing, caching, batch, then Meterline's committed discount. Each lever works on the cost left by the one before and is only applied if it lowers the cost, so savings never double-count. This takes under a millisecond and costs nothing to serve.
2. **Plain-English intake (optional).** The text goes to `/api/intake`. The route checks length (2,000 characters), the per-IP rate limit, and reserves the call's worst-case cost against today's cap *before* calling Gemini. Gemini returns JSON, which zod checks. Valid lines go back to the browser, which shows them for review; anything else returns a reason code and the user keeps the form. Details in PROMPTS.md.
3. **Share.** `/api/reports` receives the workload lines, not the numbers. It re-runs the engine on the server so a link can't show made-up savings, and stores lines plus a snapshot of the result. `/r/<id>` renders that snapshot; the page shell is prerendered and the report streams in.
4. **Leads.** `/api/leads` stores the email (plus optional company, role and spend band) in a separate table from reports, so a shared link can never reveal who made it. If a report is attached, it sends a summary email through Resend. A failed email never loses the saved lead.

## Why this stack

| Choice | Why |
|---|---|
| **Next.js (App Router) + TypeScript** | One codebase for the page, the API routes and the generated preview images. TypeScript types are shared by the engine, the form and the server. |
| **Engine in the browser** | Instant results, works without a database or AI, zero server cost per estimate, and the logic is fully unit-testable. |
| **Tailwind CSS** | Fast to build a consistent, responsive layout without a component library adding weight. |
| **zod (`zod/mini`)** | One schema checks the form, saved reports, API input and LLM output. The `mini` build cut the form's JavaScript from 38 KB to 25 KB (gzipped). |
| **Gemini (AI Studio free tier)** | Structured JSON output, a usable free tier, and the job (extraction, not reasoning) suits a small model. Called with plain `fetch`, no SDK. |
| **Supabase Postgres** | Free hosted Postgres. Atomic SQL functions make the rate limiter and spend cap correct even when requests arrive at the same moment. Row-level security is on with no policies, so only the server's key can read or write. |
| **Resend** | A simple REST API and a free tier, enough for a demo. |
| **Vercel** | Zero-config Next.js hosting, a deploy on every push, free Hobby plan. |

## Cost and latency bounds

| Path | Latency | Cost per use |
|---|---|---|
| Estimate (form → results) | Instant: the engine runs in the browser | $0 |
| AI intake | About 3s typical (Flash-Lite). Worst case about 30s: 12s timeout on Flash-Lite, then 18s on Flash, then the form | Worst case about $0.025; we reserve $0.03 per call |
| Save / share a report | One database insert, well under a second | $0 on free tiers |
| Share page | Static shell served instantly; the report streams in after one database read | $0 |

**Hard limits:** 5 AI calls per IP per 10 minutes and 20 per day; 30 report saves per IP per hour; 5 lead submissions per IP per hour; LLM spend capped at $1/day by default (`LLM_DAILY_CAP_USD`, clamped to a maximum of $5). The Gemini key has no billing attached, so Google's free quota is a second stop. If the database is missing, the AI switches off rather than run uncapped.

## Handling 10,000 reports a day

What already scales:
- **Estimates cost nothing**, because the engine runs on the user's device. 10,000 or 1,000,000 estimates a day make no difference to the server.
- The landing page is fully static and served from Vercel's CDN.

What would need to change, in order:
1. **The AI budget.** At 10,000 reports a day, if 30% start from the AI box, that's 3,000 calls a day. At Flash-Lite prices that's still roughly $10–20/day in the worst case, more than the $5 ceiling. Steps: enable billing with a monthly budget alert, cache answers for identical descriptions, and show the AI box to people who haven't filled the form rather than to everyone.
2. **The rate-limit table** gains a row per IP per window and is never cleaned up. Add a scheduled job (Supabase `pg_cron`) to delete rows older than a day, or move rate limiting to Redis (e.g. Upstash).
3. **Email.** Resend's free plan has a small daily limit and needs a verified domain to send to anyone but the owner. Verify a domain and move to a paid plan.
4. **Database size.** Each saved report is a few KB, so 10,000 a day is tens of MB a day. The free Supabase plan's storage would last a long time at a realistic share rate, but reports would need an expiry policy or a paid plan eventually.
5. **Abuse at scale.** The honeypot and per-IP limits stop casual bots. At 10k/day I'd add Vercel's bot protection or a CAPTCHA only on the lead form.

## Known limitations

- Prices are a snapshot (checked 16 Dec 2026, see PRICING_SOURCES.md) and are updated by hand. A scheduled job that checks provider pages and opens a pull request would be the next step.
- Routing savings depend on an assumed share of "easy" requests per task type (`src/lib/engine/assumptions.ts`). They're stated in every report, but they're assumptions.
- A mistyped `/r/<id>` link shows the "not found" page but returns HTTP 200, because the page streams after the status is sent. Those pages are noindexed.
