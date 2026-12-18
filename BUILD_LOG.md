# Build log

## Day 1 — 2026-12-16
**Hours worked:** 1.5
**Shipped today:** Read the brief and picked the stack (Next.js + TypeScript + Tailwind on Vercel, Supabase, Resend, Gemini for the intake). Set up the project with lint, type-check, Vitest and a GitHub Actions workflow. Built the price table for 19 models across OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq, each price checked on the provider's official page today and listed in PRICING_SOURCES.md. Named the product TokenTrim and created the repo.
**Learned:** Pricing pages move and change a lot. Two of Mistral's own pages disagree on the price of Mistral Large, Gemini 3.8 Flash doubles in price on 1 Jan 2027, and Groq no longer lists prices on groq.com/pricing. Caching and batch discounts don't always stack: on Groq they explicitly don't, on Anthropic and OpenAI they do.
**Stuck on:** Finding an open-weight host with a publicly priced flagship, mid and small model. Together AI dropped Llama from pay-as-you-go and Groq's Llama models are "contact sales". Assumption: use Groq's GPT-OSS 120B / 20B (open-weight) plus Qwen3.8 27B (preview) as the mid-tier, and flag it.
**Tomorrow:** Cost engine with tests: lever order, no double-counting, and the quality tiers in MODEL_TIERS.md.

## Day 2 — 2026-12-17
**Hours worked:** 2
**Shipped today:** The cost engine (`src/lib/engine`) as pure TypeScript with no AI in it. It applies five levers in a fixed order (downgrade, routing, caching, batch, then Meterline's 20%), each on the cost left by the one before, and only when it actually lowers the cost. Quality tiers for all 19 models across six task types, backed by Artificial Analysis and Arena leaderboard scores (MODEL_TIERS.md). 28 tests, including one proving lever savings add up exactly with nothing counted twice, and one running the brief's support-bot example on real prices.
**Learned:** Caching and batch interact in ways that are easy to get wrong. On Groq the discounts don't stack, so a batched request should get whichever is cheaper, not both. Small prompts can fall below a provider's minimum cacheable length (e.g. 1,024 tokens on OpenAI), so "just turn on caching" sometimes saves nothing.
**Stuck on:** Public benchmarks barely cover extraction and summarisation for frontier models. Assumption: tier those on the general Artificial Analysis index plus provider positioning, and say so in MODEL_TIERS.md. Also picked a routing split (30% of chat, 10% of agentic) that I can't prove for every team; it's a stated, conservative assumption in `assumptions.ts`.
**Tomorrow:** Workload form (multi-line, saved across reloads) and the results page with headline numbers, per-line breakdown, top-3 comparison and the lever chart. First deploy to Vercel.

## Day 3 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:** First deploy, live at https://tokentrim-cyan.vercel.app. The workload form (several lines, saved in the browser and re-checked against the schema on reload) and the results page: headline numbers, a lever-by-lever chart, a card per line with the recommended change and reason, and the top three options at the user's quality bar. Honest "already lean" message under $50/month and the Meterline offer above $1,000/month. Wrote up the five customer conversations from yesterday. Footer and results say plainly that the tool is built for Meterline, because one CTO asked "are you getting a cut from anyone?".
**Learned:** Defaults matter as much as the maths. My first default line used a 2,000-token prompt with a 50% repeated prefix, which is 1,000 tokens, just under OpenAI's 1,024-token caching minimum, so the very first report showed $0 from caching. The engine was right, but it looked broken. Raised the default to 3,000 tokens. Also: rendering the form client-only avoids a flash of default values when saved data loads.
**Stuck on:** Git push was rejected because my machine had a second GitHub account cached. Fixed by putting the account name in the remote URL.
**Tomorrow:** Plain-English intake with Gemini (schema-validated, with fallback to the form), saving reports to Supabase, rate limiting and the daily spend cap. First Vercel deploy.
