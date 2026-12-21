# Retro

## 1. The hardest bug, and how I found it

On Day 4, after connecting Supabase and redeploying, the very first call to the AI intake returned `{"reason":"rate_limited"}`. Nobody had used it yet, so it couldn't really be rate-limited.

**What I suspected first:** the limiter maths. Maybe the window logic was wrong, or every visitor shared one IP behind Vercel's proxy, so one counter filled up instantly.

**What I tried:** I called a different endpoint, `/api/reports`, which has its own, much looser limit. It also said `rate_limited`. Two routes with different limits failing the same way pointed away from the limiter maths and towards the thing both share: the database call behind them.

The real cause was hiding in a decision I'd made on purpose. The limiter *fails closed*: if it can't reach the database, it refuses the request, so the paid AI call can never run unprotected. That's the right behaviour, but my code didn't log the error, so a database failure looked exactly like a real rate limit.

**What worked:** I added logging for the Supabase error, then checked the setup. A brand-new Supabase project didn't grant the server's service role permission on tables and functions created through the SQL editor, so every call was refused. Adding explicit `grant` statements for the service role (now in the migration file) fixed it, and saving a report worked on the next try.

**What I took from it:** fail-closed is correct for anything that costs money, but a silent failure is a bug of its own. Every refusal now logs why. A green unit-test run didn't catch this either; only testing the real deployment against a real database did.

## 2. A decision I reversed

I first set up the intake to call `gemini-3.8-flash`, with the smaller `gemini-3.5-flash-lite` as a fallback. My reasoning was that the bigger model would read messy descriptions more accurately, and the small one was only there for emergencies.

Live testing changed my mind. On the free tier, Flash often returned HTTP 503 ("currently experiencing high demand") or took longer than my timeout. With Flash first, a typical request took about 27 seconds: Flash timing out, then Flash-Lite answering. Nobody waits 27 seconds on a landing page; they'd leave long before the report.

When I looked at what Flash-Lite actually returned for the brief's own example, it was correct: two workloads, sensible token estimates, the nightly job marked as fully batchable, and honest "AI estimated" markers. The task is extraction into fields, not deep reasoning, and every answer passes through zod anyway, so a weaker answer gets rejected rather than shown.

So I swapped the order: Flash-Lite first with a 12-second timeout, Flash as the fallback with 18 seconds. The same request dropped from about 27 seconds to about 3, and Flash-Lite is about 5x cheaper per token, which also leaves more room under the daily spend cap.

What changed my mind was evidence from the real system. "Use the best model" sounds safe, but for a narrow, validated task, speed and reliability mattered more than raw capability.

## 3. How the intake prompt evolved

**The input that broke it** was the brief's own example: *"We run a support bot on GPT-4-class models, about 40k chats a month with a long system prompt. We also tag around 200k support tickets every night."*

The first version failed before the model even read it. I had put every rule into the JSON schema sent to Gemini: enums for task type and quality, minimum and maximum on every number, a maximum of 10 lines, and an enum for the `inferred` field names. When the request fell back to Flash-Lite, Google rejected it with HTTP 400: *"The specified schema produces a constraint that has too many states for serving."* The prompt was fine; the schema was too strict to serve.

**The fix:** split the responsibility. The schema sent to Gemini now constrains only `modelId` to our price-table ids, because a wrong model id is the one mistake we can't recover from. Everything else (ranges, enums, the line limit, valid `inferred` names) is enforced by zod in our own code, which was already the real gate. I moved the limits into the prompt text too ("Return at most 10 lines… shares are between 0 and 1"), so the model aims for them, and I added two tests proving zod still rejects what the schema no longer blocks, such as an unknown task type.

**One judgement call in the prompt:** people describe chats, but providers bill per request, and one chat is several requests. The prompt assumes 4 requests per chat and makes the model mark that as inferred. So "40k chats" becomes 160,000 requests a month, flagged amber in the form for the user to correct. I'd rather show an honest, visible guess than a confident wrong number.

## 4. How I used AI coding tools

**Which tool:** Claude Code (Anthropic's coding assistant), used through the whole week.

**What for:** most of the typing. It wrote the large majority of the code (the cost engine, the API routes, the React components, the tests) and first drafts of most of the docs, in many small steps, with me steering. I set the direction and the constraints: the stack, the "no AI in the maths" rule, the six-day plan, keeping everything on free tiers, and what "honest" means on the results page. I did all the account and deployment work (GitHub, Vercel, Supabase, Gemini, Resend, the environment variables), ran the customer conversations, tested the live site, and recorded the demo.

**What I didn't trust it with:**
- **The customer conversations.** The brief says invented interviews are an instant rejection, and the tool refused to make any up anyway. I messaged real people and pasted their real replies; the quotes are verbatim.
- **Secrets.** API keys never went into the chat; I pasted them straight into Vercel.
- **Its own green tests as proof.** Every feature was checked against the deployed site, which is where the real bugs showed up.

**A time it was wrong and got caught:** the share-page preview image passed type-checks and worked locally, so it looked done. On the live site it returned HTTP 500 for every real report. Locally there was no database, so it only ever drew the fallback image. With real data, two lines mixed text and variables inside one element, which the image renderer can't handle. Fetching the live image URL caught it, not the local check. A smaller one: an AI-drafted paragraph in PROMPTS.md credited a design choice to a customer conversation that never happened. It was caught by checking the sentence against CUSTOMER_CONVERSATIONS.md and removed before it was committed. Since then, every claim about users in these docs has been checked against what people actually said.

## 5. Self-rating

- **Discipline: 7/10.** Work and commits happened on all six days with a log entry for each, but some days were short evening sessions around my job, and the Day 4 log was written the next morning.
- **Code quality: 7/10.** Typed throughout, a pure and well-tested engine, and one zod schema shared by every layer; but there are no component or end-to-end tests, and much of the code was AI-written under my direction rather than by my own hand.
- **Design sense: 7/10.** Clean, readable, scores 100 on PageSpeed mobile and works at 375px, but it's a careful, safe design rather than a memorable one.
- **Problem-solving: 8/10.** The real problems (silent database permissions, an over-strict schema, an overloaded model, a renderer crash) were found by testing the live system and fixed at the root, not patched over.
- **Product thinking: 8/10.** The honest "already lean" message, the separate Meterline line and the shareable report for approvers all came straight from what real users told me.
