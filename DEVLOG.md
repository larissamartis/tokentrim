# Dev log

A technical, commit-level log of the build, generated from `git log`. [BUILD_LOG.md](BUILD_LOG.md) has the daily narrative (hours, what I learned, what I got stuck on); this file lists every change behind it.

**Status at submission:** CI (lint, type-check, 50 tests) green on the latest commit · deployed at https://tokentrim-cyan.vercel.app · commits on 6 distinct days.

## Day 1: 2026-12-16

_Project setup, CI and the sourced price table._ (5 commits)

- `09e07c7` Initial commit from Create Next App
- `07387fc` chore: add vitest, type-check script and CI workflow
- `00969d3` feat: add sourced price table for six providers
- `39d469d` fix(ci): generate Next.js route types before type-check
- `d4fb426` docs: add day 1 build log entry

## Day 2: 2026-12-17

_Deterministic cost engine, quality tiers and their tests._ (4 commits)

- `ade2199` feat(engine): deterministic cost engine with ordered levers
- `8382b8a` feat(tiers): quality tiers per task type backed by public benchmarks
- `0d128c6` test(engine): check the brief's support-bot example on real prices
- `9a17e61` docs: add day 2 build log entry

## Day 3: 2026-12-18

_Workload form, results page, landing page, first deploy and performance work._ (11 commits)

- `a2d474e` docs: write up five customer conversations
- `758ce68` feat(workload): zod schema shared by form, storage and future AI intake
- `f317b80` feat(results): report with headline numbers, lever chart and top-3 options per line
- `b1d576e` feat(form): multi-line workload form that survives page reloads
- `af1da42` feat(landing): hero, how-it-works and Meterline disclosure
- `90037f5` docs: add day 3 build log entry
- `b300300` perf: switch to zod/mini and mount the estimator after first paint
- `7438733` perf: build the estimator when it scrolls into view or on first interaction
- `ee40096` fix(a11y): give the estimator placeholder a status role
- `03dcb54` docs: note deploy and Lighthouse findings in day 3 log
- `c1c306d` docs: add Lighthouse investigation to day 3 log

## Day 4: 2026-12-19

_Gemini intake, Supabase, rate limits and spend cap, share links, leads, and fixes found by testing live._ (13 commits)

- `5adc932` feat(intake): prompt and schema validation for plain-English workloads
- `2dbdd55` feat(intake): Gemini intake endpoint with rate limits and a daily spend cap
- `3fbbbce` feat(share): save reports and share them at /r/<id> with a preview image
- `47ffddd` feat(leads): email capture with optional company, role and spend band
- `97bf64e` feat(ui): plain-English intake box, AI-estimate markers, share link and follow-up form
- `d5f826d` chore: document all env vars and safe defaults
- `dbbec02` fix(db): grant the server role explicit access and log limiter errors
- `4f90c84` chore(intake): surface Gemini's error status and message
- `61acd8c` feat(intake): fall back to Gemini Flash-Lite when Flash is overloaded or slow
- `841ca17` fix(intake): simplify the response schema Gemini enforces; validate the rest in zod
- `074a0d0` perf(intake): try Flash-Lite first, Flash as fallback
- `70a4a79` fix(share): build each preview-image line as one text node
- `6ba4353` docs: PROMPTS.md with the intake prompt, validation and what failed in testing

## Day 5: 2026-12-20

_Engineering docs, screenshots, preview images and the demo video link._ (7 commits)

- `cc57745` docs: day 4 build log
- `21f08f4` feat(seo): preview images for the landing page and Twitter cards
- `c8e3238` docs: ARCHITECTURE.md and TESTS.md
- `52639c8` docs: README with screenshots, setup, env vars and key decisions
- `6426114` docs: day 5 build log and latest PageSpeed report
- `b64ade1` docs: deploy steps in README
- `4aeb687` docs: add demo video link

## Day 6: 2026-12-21

_Business docs, FAQ section, retro and final checks._ (4 commits)

- `c5e07b6` docs: GTM.md and UNIT_ECONOMICS.md
- `71b55c5` docs: METRICS.md and LANDING_COPY.md; add FAQ section to the landing page
- `0251da8` docs: RETRO.md
- `b2ae80f` docs: day 6 build log

## Notable fixes and why

| Problem | Found by | Fix |
|---|---|---|
| CI type-check failed: `LayoutProps` not found | First CI run | Run `next typegen` before `tsc`, since generated route types aren't committed |
| First report showed $0 from caching | Manual test of the default line | The 1,000-token repeated prefix sat just under OpenAI's 1,024-token cache minimum; default prompt raised to 3,000 tokens |
| Every API call returned `rate_limited` on a fresh database | Live test after connecting Supabase | The service role lacked grants on SQL-created objects, and the fail-closed limiter hid it; explicit grants plus error logging |
| Gemini rejected the response schema ("too many states") | Live test | Only `modelId` stays an enum in the schema; zod enforces the rest |
| `gemini-3.8-flash` returned 503s or timed out | Live test | Flash-Lite first, Flash as fallback; ~27s down to ~3s |
| Share-page preview image returned HTTP 500 | Fetching the live image URL | One text node per element in the image renderer |
