# Go-to-market

## Target user

**The engineering lead (EM, staff or founding engineer) at a seed to Series B startup that shipped an LLM feature 3–12 months ago and now spends about $2,000–$30,000 a month on LLM APIs.**

They picked the provider's flagship at launch because it worked in the demo, and nobody has revisited it. They trust a number with a source but don't have time to price 20 models. Below ~$1,000/month a migration isn't worth it; above ~$50,000/month someone is already negotiating with providers.

## The moment they need it

Something made the bill visible: the invoice jumped after a launch, a founder asked why OpenAI is a top-three vendor, a budget review needs cost per user, or a cheaper model just launched. They search "reduce OpenAI API costs", "LLM pricing calculator", "GPT vs Claude vs Gemini pricing", "is prompt caching worth it".

In my five conversations (CUSTOMER_CONVERSATIONS.md), teams hadn't switched because of inertia ("it works, and no one's had time to test others") and approvals ("changing it means approvals and all that"), not missing prices. So the output must be something an engineer can forward to whoever signs off. The two largest bills (₹3–8 lakh a month) belonged to an engineering manager and a CTO, which matches the target user.

## Where they spend time

- **Hacker News:** Show HN, and threads on model launches and price changes.
- **Reddit:** r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/ExperiencedDevs.
- **Newsletters:** Latent Space, TLDR AI, Ben's Bites.
- **Communities:** Latent Space Discord, MLOps Community Slack, OpenAI and Anthropic developer forums.
- **X:** AI engineers who post price comparisons on every launch.
- **India:** founder and engineering groups on LinkedIn and WhatsApp, where cost per user bites harder against rupee revenue.

## First 100 users in 30 days, no paid budget

1. **Week 1, warm intros:** send it to the five people I interviewed and ask each for two introductions to people with bigger bills. Goal: 10 real reports and blunt feedback before launch.
2. **Week 1, Show HN:** "I priced 20 LLMs across 6 providers so you don't have to." Link the open repo and PRICING_SOURCES.md; HN rewards visible sources and honesty ("it tells you when you're already lean"). Stay in the thread all day.
3. **Weeks 2–3, ride launches:** within 24 hours of any new model or price change, post "what this means for a typical support bot" with a share link on X, Reddit and Discord. The preview image shows the savings figure, so every post advertises the tool.
4. **Weeks 2–4, answer questions:** reply to recent "how do I cut my OpenAI bill" threads with a worked answer, not just a link.
5. **Week 4, data post:** "What 100 teams told TokenTrim about their LLM bills" (anonymous aggregates: most common model, median waste, most-missed lever).

Built-in loop: reports are made to be forwarded to an approver, and each forward is a new visitor who often has the same problem.

## A channel only Meterline can use

**Meterline's routing gateway.** Meterline already sees, with permission, the real request mix of gateway users. It can give every new sign-up a TokenTrim report pre-filled from a week of their actual traffic, with no guessed token counts. Those reports are more accurate, so they convert better, and a user who sees a large committed-capacity saving is one click from a sales call. A third-party calculator has no usage data to do this.

## Good week-1 numbers

Targets, not results:

| Metric | Target |
|---|---|
| Unique visitors | 1,500 (mostly Show HN) |
| Reports generated | 400 (~25% of visitors) |
| Share links created | 60 (15% of reports) |
| Emails captured | 50 (12% of reports) |
| Qualified reports (over $1,000/month savings) | 40 |
| Meterline calls booked | 4–5 |

If Show HN doesn't reach the front page, expect about a tenth of the traffic; warm intros and launch-day posts then become the main channel.
