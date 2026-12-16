# Pricing sources

Every price the cost engine uses lives in `src/lib/pricing/models.ts`, and each one is listed here with the official page it came from. All prices are USD per 1M tokens at the standard (non-priority, short-context) rate.

**How caching is modelled:** "write" is what the provider charges to put the repeated prefix into cache; "read" is what each later request pays for the cached part. Where a provider lists no separate write charge, the engine uses the normal input price for writes, so a write is never counted as free.

## OpenAI
- gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6.1-terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: write $10.00 / $2.50 / $1.25 / $0.125, read $0.40 / $0.10 / $0.05 / $0.01 per 1M tokens (Astra / Sol / Terra / Luna; 30-minute write = 1.25× input; minimum 1,024 tokens) — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-16
- Batch: 50% off, cached input included — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic
- claude-fable-5-2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- claude-opus-5-5: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- claude-sonnet-5-5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- claude-haiku-5-5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens; above that $0.50 / $2.50) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: write $10.00 / $5.00 / $2.50 / $0.125, read $0.20 / $0.20 / $0.10 / $0.01 per 1M tokens (Fable / Opus / Sonnet / Haiku; 5-minute cache; minimum 512 tokens) — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-16
- Batch: 50% off, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google (Gemini)
- gemini-4-carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- gemini-4-hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- gemini-3.8-flash: input $1.50 / output $7.50 per 1M tokens (price from 1 Jan 2027; until 31 Dec 2026 it is $0.75 / $3.75) — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Prompt caching (implicit): read $0.20 / $0.075 / $0.15 / $0.03 per 1M tokens (Carbon / Hydrogen / 3.8 Flash / Flash-Lite; minimum 4,096 tokens) — https://aistudio.google.com/docs/caching — checked 2026-12-16
- Cache writes: Gemini 4 models $5.00 / $1.875 (1.25× input, effective 12 Jan 2027 per the pricing page); Flash models have no separate write charge, so the engine uses the input price — https://aistudio.google.com/docs/pricing — checked 2026-12-16
- Batch: 50% off — https://aistudio.google.com/docs/pricing — checked 2026-12-16

## Mistral
- mistral-large-4-0: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- mistral-small-2603 (Small 4): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- ministral-3b-2512 (Ministral 3 3B): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Prompt caching: Large 4 only, read $0.07 per 1M tokens; no write charge listed — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Batch: 50% off, all models — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-16

## DeepSeek
- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- deepseek-flash: input $0.30 / output $1.20 per 1M tokens (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Prompt caching (automatic): read $0.044 / $0.006 per 1M tokens (cache hit, peak); no write charge — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Batch: no batch API listed. Off-peak hours are 50% cheaper; the engine uses peak prices so savings aren't overstated.

## Groq (open-weight models)
- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-16
- qwen/qwen3.8-27b (preview): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-16
- Prompt caching: read $0.17 / $0.09 per 1M tokens (gpt-oss models only, 50% off input) — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch: 50% off; does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-16

## Where I had to make a call
- **Mistral Large:** the FAQ on mistral.ai/pricing says $0.50 / $1.50, but the docs pricing table and the model page both say $0.70 / $2.10. I used the docs figure because it is the more detailed and more conservative of the two.
- **Gemini 3.8 Flash:** its price doubles on 1 Jan 2027. The tool launches after that, so I used the 2027 price.
- **Groq:** groq.com/pricing no longer lists per-model prices; they're in the console docs and shown as "tokens per $1", so they're rounded. Llama 3.3 70B and Llama 3.1 8B now show "contact sales", so Qwen3.8 27B (a preview model) is the only publicly priced mid-size option.
- **Together AI** was my first choice for open-weight models, but its pay-as-you-go list no longer includes Llama, so I switched to Groq.
- **DeepSeek** sells only two models, so it has no mid-tier.
