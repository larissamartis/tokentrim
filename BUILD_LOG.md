# Build log

## Day 1 — 2026-12-16
**Hours worked:** 1.5
**Shipped today:** Read the brief and picked the stack (Next.js + TypeScript + Tailwind on Vercel, Supabase, Resend, Gemini for the intake). Set up the project with lint, type-check, Vitest and a GitHub Actions workflow. Built the price table for 19 models across OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq, each price checked on the provider's official page today and listed in PRICING_SOURCES.md. Named the product TokenTrim and created the repo.
**Learned:** Pricing pages move and change a lot. Two of Mistral's own pages disagree on the price of Mistral Large, Gemini 3.8 Flash doubles in price on 1 Jan 2027, and Groq no longer lists prices on groq.com/pricing. Caching and batch discounts don't always stack: on Groq they explicitly don't, on Anthropic and OpenAI they do.
**Stuck on:** Finding an open-weight host with a publicly priced flagship, mid and small model. Together AI dropped Llama from pay-as-you-go and Groq's Llama models are "contact sales". Assumption: use Groq's GPT-OSS 120B / 20B (open-weight) plus Qwen3.8 27B (preview) as the mid-tier, and flag it.
**Tomorrow:** Cost engine with tests: lever order, no double-counting, and the quality tiers in MODEL_TIERS.md.
