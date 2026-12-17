# Model quality tiers

TokenTrim only recommends a model for a task if it's placed in a tier for that task. The tiers live in `src/lib/tiers/tiers.ts`; this file explains every placement.

| Tier | Meaning | Allowed when the user picks… |
|---|---|---|
| 1 — Frontier | Among the best available for this task | "Must stay frontier", "Good enough", "Cheapest that works" |
| 2 — Strong | Clearly capable; a small, measurable step below frontier | "Good enough", "Cheapest that works" |
| 3 — Basic | Does the job for simpler versions of this task | "Cheapest that works" |
| (not listed) | Benchmarks suggest it isn't reliable for this task | Never recommended |

Scores below were read on 2026-12-17. Artificial Analysis scores are for the reasoning setting each page shows (often "Max"), so cheaper effort settings may score lower.

## Sources

| Short name | What it measures | URL |
|---|---|---|
| **AA Index** | Artificial Analysis Intelligence Index v5: composite of their evaluations | https://artificialanalysis.ai/leaderboards/models |
| **AA model pages** | Per-model scores for Terminal-Bench 4.1 (TB), FrontierCode-AA 2.0 (FC), AutomationBench-AA (Auto), AA-LCR long-context reasoning (LCR), IFBench (IFB), τ²-Bench | https://artificialanalysis.ai/models/ + model slug, e.g. `/models/claude-sonnet-5-5` |
| **Arena text** | Human-preference Elo for general chat | https://arena.ai/leaderboard/text |
| **Arena WebDev** | Human-preference Elo for building web apps | https://arena.ai/leaderboard/webdev |
| **Provider docs** | How each provider positions its own models | Anthropic: https://platform.claude.com/docs/en/about-claude/models/overview · OpenAI: https://developers.openai.com/api/docs/models · Google: https://aistudio.google.com/docs/models · Mistral: https://docs.mistral.ai/getting-started/models/models_overview/ · Groq: https://console.groq.com/docs/models |

## Chat
Cut-offs on **AA Index**, cross-checked with **Arena text**.

| Tier | Models | Evidence |
|---|---|---|
| 1 | Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Carbon, Claude Opus 5.5 | AA Index 65 / 64 / 60 / 59. Arena text ranks 6, 1, 2, 7. |
| 2 | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen, GPT-6.1 Terra | AA Index 57 / 55 / 54 / 51. Hydrogen is Arena text rank 15 (1495). |
| 3 | DeepSeek V4.1 Flash, Claude Haiku 5.5, Gemini 3.8 Flash, GPT-6 Luna, Mistral Large 4, DeepSeek V4 Pro, Qwen3.8 27B | AA Index 41 / 37 / 31 / 28 / 26 / 23 / 20. Gemini 3.8 Flash also ranks 14 on Arena text. |
| — | Gemini 3.5 Flash-Lite, GPT-OSS 120B, Mistral Small 4, Ministral 3B, GPT-OSS 20B | AA Index 12 or below, or not scored. |

## Classification / extraction
**Coverage is thin here.** IFBench (precise instruction-following, the closest public proxy for extraction) is only published for the four small open models. For the rest I used the AA Index plus provider positioning. Extraction is an easier task than open chat, so the bar per tier is lower.

| Tier | Models | Evidence |
|---|---|---|
| 1 | Fable 5.2, Astra, Carbon, Opus 5.5, Sol, Sonnet 5.5, Hydrogen, Terra | AA Index 51 or above. |
| 2 | DeepSeek V4.1 Flash, Claude Haiku 5.5, Gemini 3.8 Flash, GPT-6 Luna, Mistral Large 4 | AA Index 26–41. Anthropic positions Haiku 5.5 "for high-volume, latency-sensitive tasks such as classification, extraction, and routing"; OpenAI calls Luna its "most efficient model for focused, high-volume tasks". |
| 3 | DeepSeek V4 Pro, Qwen3.8 27B, Gemini 3.5 Flash-Lite, GPT-OSS 120B, GPT-OSS 20B, Mistral Small 4 | IFB 69.0 (GPT-OSS 120B), 65.1 (20B), 48.2 (Small 4). Google positions Flash-Lite as its "most cost-effective" model "for high-throughput execution". V4 Pro / Qwen: AA Index 23 / 20. |
| — | Ministral 3B | IFB 26.8: too unreliable at following exact output formats. |

## Summarisation and RAG / Q&A
Both are mostly about reading long context accurately, so they share one tier list. **AA-LCR** only separates the smaller models (most others score 80–85%), so above that I used the AA Index.

| Tier | Models | Evidence |
|---|---|---|
| 1 | Fable 5.2, Astra, Carbon, Opus 5.5 | AA Index 59–65. LCR 83.3 (Fable), 84.7 (Opus). |
| 2 | Sol, Sonnet 5.5, Hydrogen, Terra, Haiku 5.5, Luna, Gemini 3.8 Flash, DeepSeek V4 Pro | LCR 82.7 (Sonnet, Terra, Haiku), 83.3 (Luna), 81.3 (3.8 Flash), 80.3 (V4 Pro): within a few points of frontier. Sol / Hydrogen: AA Index 57 / 54 (no LCR published). |
| 3 | DeepSeek V4.1 Flash, Mistral Large 4, Qwen3.8 27B, Gemini 3.5 Flash-Lite | LCR 82.0 (Qwen), 76.0 (Flash-Lite). V4.1 Flash and Large 4 have no LCR score; placed on AA Index (41 / 26). |
| — | GPT-OSS 120B, Mistral Small 4, GPT-OSS 20B, Ministral 3B | LCR 52.0 / 49.7 / 34.7 / 17.0. |

## Code generation
Cut-offs on **Terminal-Bench 4.1** and **FrontierCode-AA**, cross-checked with **Arena WebDev**.

| Tier | Models | Evidence |
|---|---|---|
| 1 | Astra, Fable 5.2, Opus 5.5, Sonnet 5.5, Carbon, Sol | TB 59–66 and FC 40–49. Arena WebDev ranks 1, 3, 2, 5, 7, 9. |
| 2 | Terra, Hydrogen, DeepSeek V4.1 Flash | TB 53–57, FC 28–42. V4.1 Flash is on Arena WebDev's frontier list (1710). |
| 3 | Haiku 5.5, Luna, Gemini 3.8 Flash, Mistral Large 4, DeepSeek V4 Pro | TB 12–33, FC 15–35. Mistral calls Large 4 "our most capable model for agentic coding". |
| — | Qwen3.8 27B, Flash-Lite, Small 4, Ministral 3B, GPT-OSS 120B/20B | TB 5.6 or below. |

## Agentic / multi-step
Tier 1 needs both **AutomationBench** ≥ 69 and **Terminal-Bench** ≥ 55, because one weak step breaks a whole run.

| Tier | Models | Evidence |
|---|---|---|
| 1 | Carbon, Fable 5.2, Astra, Sonnet 5.5, Sol, Opus 5.5, Hydrogen | Auto 77.8 / 76.4 / 74.8 / 71.8 / 71.3 / 69.5 / 76.1; TB 55–66. Anthropic positions Fable 5.2 "for demanding reasoning and long-horizon agentic work". |
| 2 | DeepSeek V4.1 Flash, Terra | Auto 73.4 / 60.2, TB 53.0 / 56.6. |
| 3 | Gemini 3.8 Flash, Mistral Large 4, DeepSeek V4 Pro, Luna, GPT-OSS 120B | Auto 53–60. GPT-OSS 120B has no Auto score; placed on τ²-Bench 65.8. |
| — | Haiku 5.5, Flash-Lite, Small 4, Ministral 3B, GPT-OSS 20B, Qwen3.8 27B | Auto 35.4 or below, or TB 5.6 (Qwen). |

## Where I had to use judgement
- **The cut-off lines are mine.** The scores are public; where one tier ends and the next begins is a call. I put the lines at natural gaps in the scores (e.g. chat jumps from 51 to 41 on AA Index).
- **Extraction, summarisation and RAG have thin data.** No public leaderboard covers all 19 models for these tasks, so I leaned on the general index plus provider positioning. These are the tiers I'd most want to test with real prompts (the "live spot-check" bonus feature).
- **Some scores look odd.** GPT-OSS 120B scores 87.8% on LiveCodeBench but 0.0 on Terminal-Bench 4.1 and 4 on the AA Index; DeepSeek V4 Pro (Index 23) scores below the cheaper V4.1 Flash (41). I placed both on the benchmarks closest to each task and didn't override the data.
- **Deprecated or preview models:** Artificial Analysis marks Gemini 3.8 Flash and Qwen3.8 27B as deprecated, and Groq lists Qwen3.8 27B as preview-only. They stay in the table because they're still sold, but the results page should warn before recommending them.
- **Effort settings:** most AA scores are at maximum reasoning effort. A team running at low effort may see less quality than these tiers suggest.
