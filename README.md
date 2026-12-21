# TokenTrim

**Find out what your LLM API bill should cost.** Describe your workloads (in a form or in plain English) and TokenTrim shows which cheaper models, prompt caching and batch pricing would cut your bill, line by line, with a public source for every price. Free, no sign-up, built for Meterline as a lead magnet.

**Live:** https://tokentrim-cyan.vercel.app
**Demo video (5 min):** https://www.loom.com/share/c65e3e7c1f8b4044b03e08d54a85389c

![Landing page](docs/screenshots/hero.png)

## Screenshots

| Workload form with plain-English intake | Savings report |
|---|---|
| ![Form](docs/screenshots/form.png) | ![Report](docs/screenshots/report.png) |

| Mobile (390px) |
|---|
| <img src="docs/screenshots/mobile.png" width="300" alt="Report on mobile"> |

## What it does

- **Estimate:** one line per workload (model, requests, tokens, task, quality need, how much of each prompt repeats, how much can wait). Saved in the browser, so a reload doesn't lose it.
- **Plain-English intake (optional):** "Support bot on GPT-4, 40k chats a month…" becomes form lines via Gemini. The AI only fills in fields, never does the maths, and every guessed number is marked "AI estimated" until you check it. If the AI fails, the form still works.
- **Report:** today's cost vs. optimised cost, savings per lever (cheaper model, routing, caching, batch), a card per workload with the reason and the top three options at your quality bar. An honest "you're already lean" message when savings are under $50/month.
- **Share:** a link (`/r/<id>`) with a generated preview image for Slack/WhatsApp/LinkedIn. It never shows your email or company.
- **Follow-up:** "email me this report", a Meterline call for savings over $1,000/month, or a price-drop alert for lean setups.

## Quick start

Requires Node 22+.

```bash
git clone https://github.com/larissamartis/tokentrim.git
cd tokentrim
npm install
cp .env.example .env.local   # optional: the estimator works with no keys at all
npm run dev                  # http://localhost:3000
```

```bash
npm test           # 50 unit tests (Vitest)
npm run lint
npm run typecheck
npm run build
```

To enable saving, sharing and the AI box, create a free Supabase project, run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) in its SQL editor, and fill in the variables below.

### Deploy

1. Push the repo to GitHub, then in Vercel choose **Add New → Project** and import it. The defaults (framework Next.js, `npm run build`) work as they are.
2. Create a free Supabase project and run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) in its SQL editor.
3. In Vercel, open **Settings → Environment Variables** and add the variables below.
4. Redeploy. Every push to `main` then deploys automatically.

## Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | AI intake | Google AI Studio key. Free tier, no billing needed. |
| `GEMINI_MODEL` | — | Optional override of the first model (default `gemini-3.5-flash-lite`). |
| `AI_INTAKE_ENABLED` | — | Set to `false` to switch the AI box off. |
| `LLM_DAILY_CAP_USD` | — | Daily LLM spend cap, default `1`, never above `5`. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saving, sharing, leads, rate limits | Server-only secret key. Without it, the AI box is also off, because there's no shared spend counter. |
| `IP_HASH_SALT` | Rate limits | Any long random string; IPs are stored only as salted hashes. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report emails | Without a verified domain, Resend only sends to the account owner. |
| `NEXT_PUBLIC_SITE_URL` | Share links, emails, preview images | e.g. `https://tokentrim-cyan.vercel.app` |

## Decisions

1. **The maths is deterministic code, not AI.** Every saving comes from `src/lib/engine`, a pure TypeScript function with 19 tests, including one proving the per-lever savings add up exactly to the total. An LLM picking "a cheaper model" would be unrepeatable and impossible to test. The LLM is limited to the one job it's good at: turning messy text into fields.
2. **Levers are applied in a fixed order, each on what's left.** Downgrade → routing → caching → batch → Meterline. Valuing caching on the *old* model after switching models would double-count, which is the most common mistake in cost calculators. Applying levers in sequence makes the savings sum to the real difference.
3. **The estimator runs in the browser.** Results are instant, cost nothing to serve at any traffic level, and work even if the database or the AI is down. The server re-runs the engine only when saving a report, so a shared link can't show made-up numbers.
4. **Honest over impressive.** Under $50/month of savings, the report says "you're already lean" instead of inventing a bigger number; Meterline's discount is shown separately and never included in the headline; routing assumptions are printed in every report. One CTO I spoke to asked "are you getting a cut?" (see CUSTOMER_CONVERSATIONS.md), so the page says plainly who built it and that no provider pays us.
5. **Fail closed on cost, fail open on features.** If the rate limiter or spend counter can't be reached, the AI box refuses rather than run uncapped. Everything else degrades gracefully: no keys means the estimator still works, and an AI failure means you get the form with a plain message.

## Quality checks

- **Google PageSpeed Insights (mobile):** Performance 100, Accessibility 100, Best Practices 100, SEO 100 ([report](https://pagespeed.web.dev/analysis/https-tokentrim-cyan-vercel-app/mw8k71lekcuxqs985d9tyl?form_factor=mobile), run 20 Dec 2026 after all features were live).
- **CI:** lint, type-check and tests on every push (GitHub Actions).

## Docs

| File | What's in it |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Diagram, data flow, stack choices, cost and latency limits, handling 10,000 reports a day |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price, its official source and the date checked |
| [MODEL_TIERS.md](MODEL_TIERS.md) | How models are tiered per task, with benchmark sources |
| [PROMPTS.md](PROMPTS.md) | The intake prompt, validation and what failed in testing |
| [TESTS.md](TESTS.md) | All 50 tests and what each protects |
| [DEVLOG.md](DEVLOG.md) | Commit-by-commit technical log and notable fixes |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Five conversations with people who use LLM APIs |
| [BUILD_LOG.md](BUILD_LOG.md) | Day-by-day log |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · zod · Vitest · Supabase Postgres · Gemini API · Resend · Vercel
