# Landing copy

The copy live on https://tokentrim-cyan.vercel.app. The FAQ below is the same text as the FAQ section on the page ([`src/components/Faq.tsx`](src/components/Faq.tsx)).

## Hero

**Headline (7 words):**
> You're probably overpaying for your LLM API.

**Subheadline (25 words):**
> Describe your workload and see which cheaper models, caching and batch pricing would cut your bill, with a source for every number. Free, no sign-up.

**Primary CTA:**
> Check my LLM bill

Why: the headline names the suspicion the target user already has, without promising a number we can't back. "Probably" is honest, since some setups are already lean, and the tool says so. The CTA uses their words ("my bill"), not ours ("optimise", "analyse").

**Secondary CTAs after the report** (they change with the result):
- Savings over $1,000/month: "Book a call" with Meterline
- Savings under $50/month: "Tell me when prices drop"
- Otherwise: "Email me this report"
- Always: "Create share link"

## Social proof block

> ⚠️ **MOCKED.** Placeholder quotes for layout only. They are not from real users and are not on the live site. They would be replaced with real quotes, with permission, after launch.

> "We'd sent everything to the flagship model since launch. TokenTrim showed our nightly tagging job could run on a small model through the batch API. That one change was most of the saving."
> **— Mock: Engineering manager, Series A fintech**

> "I liked that it told me where every price came from. I forwarded the report to our CFO as-is."
> **— Mock: Founding engineer, seed-stage SaaS**

> "It said we were already efficient. Weirdly, that's why I trust it."
> **— Mock: CTO, edtech startup**

> **Mock stat line:** "1,200+ reports run · $2.4M in yearly savings found" *(mocked)*

## FAQ

**1. Is my data stored?**
The form stays in your browser until you choose to save or share a report. A saved report stores your workload numbers and results, never your email or company. If you leave your email, it's stored separately and used only for what you asked for. If you use the plain-English box, that text goes to Google's Gemini API to fill in the form; we don't keep it, but Google may use free-tier inputs to improve its services, so leave out customer data and secrets.

**2. How accurate is this?**
The maths is plain code, not AI, using published list prices for 20 models, each linked to the provider's pricing page with the date we checked it. The estimate is only as good as your inputs, and routing savings rely on a stated assumption about how many requests are simple. Treat it as a well-sourced starting point, and test any switch on 100–200 of your real requests first.

**3. Why should I trust a cheaper model to be good enough?**
We only recommend models in the quality tier you choose, per task, and each tier placement is backed by a public benchmark, leaderboard or provider doc, with any judgement calls written down. Benchmarks describe averages, not your edge cases, which is why every recommendation tells you to test on your messiest real inputs before switching.

**4. Who's behind this, and does anyone pay you to recommend models?**
TokenTrim is built for Meterline, which sells discounted LLM capacity. No model provider pays us. Recommendations come from prices and quality tiers only, and Meterline's discount is always shown separately, never mixed into your headline savings.

**5. What if I'm already efficient?**
Then we'll say so. If we find less than $50 a month of savings, the report tells you your setup is lean and offers an alert for when prices change, instead of inventing a bigger number.
