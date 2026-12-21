# Unit economics

Meterline is fictional, so every input is a stated assumption. The point is the shape of the maths.

## What a customer is worth

| Assumption | Value | Why |
|---|---|---|
| Customer's monthly usage at list price, **after** TokenTrim's advice | $6,000 | TokenTrim shrinks the bill first, so Meterline earns on optimised spend. A $15k/month bill might drop to $6k. |
| Price Meterline charges | 80% of list | The brief's flat 20% discount |
| Meterline's cost of capacity | 65% of list | Assumes Meterline buys committed capacity ~35% below list |
| Contract | 12 months, renewed; average life 24 months | Committed-use deals are annual |

- **Revenue per customer:** $6,000 × 0.80 = **$4,800/month → $57,600/year**
- **Gross profit:** $6,000 × (0.80 − 0.65) = **$900/month → $10,800/year** (18.75% gross margin)
- **Lifetime gross profit (24 months):** $900 × 24 = **$21,600**

To keep a healthy 3:1 ratio of lifetime gross profit to acquisition cost, **CAC must stay under $7,200.**

## CAC by channel

Time is costed at $50/hour. Each call booked costs about $100 of sales time (prep, a 30-minute call, follow-up).

| Channel (from GTM.md) | Monthly cost | Reports | Customers (at 1% call, 20% close) | CAC |
|---|---|---|---|---|
| Warm intros | 10 h = $500 | 20 | 0.04 | ~$13,000; this channel is for feedback, not revenue |
| Show HN + launch-day posts | 20 h = $1,000 | 600 | 1.2 | ($1,000 + 6 calls × $100) / 1.2 = **$1,333** |
| Answering threads + data posts | 15 h = $750 | 200 | 0.4 | ($750 + $200) / 0.4 = **$2,375** |
| Meterline gateway pre-filled reports | ~$0 marginal (one-off build ≈ $5,000, spread over 12 months ≈ $420) | 100 | 100 × 5% × 30% = 1.5 | ($420 + $500) / 1.5 = **$613** |

Gateway users get higher assumed rates (5% call, 30% close): their report uses real traffic and they already trust Meterline.

## Conversion rates needed

For the public channels, with R reports a month, a call rate c and a close rate w:

CAC = (time cost + R × c × $100) / (R × c × w)

For Show HN at 600 reports and $1,000 of time:

| Call rate | Close rate | Customers/month | CAC | Under $7,200? |
|---|---|---|---|---|
| 1% | 20% | 1.2 | $1,333 | ✅ |
| 1% | 5% | 0.3 | $5,333 | ✅ just |
| 0.5% | 10% | 0.3 | $4,333 | ✅ |
| 0.5% | 3% | 0.09 | $14,444 | ❌ |

**Rule of thumb:** report → call × call → paid must be at least about **0.03–0.04%**, roughly 1 customer per 3,000 reports. Below that, CAC breaks the 3:1 rule. The call rate depends on how many visitors have real spend, which is why GTM targets engineering leads, not hobbyists.

## What must be true for $1M ARR in 18 months

At $57,600 per customer, $1M ARR is **18 paying customers** by month 18.

| Scenario | Revenue per customer | Customers needed | Reports per customer | Total reports in 18 months | Per month |
|---|---|---|---|---|---|
| Base (1% call, 20% close, $6k usage) | $57,600 | 18 | 500 | 9,000 | 500 |
| Smaller customers ($2k usage) | $19,200 | 53 | 500 | 26,500 | ~1,500 |
| Smaller + weaker funnel (0.5%, 10%) | $19,200 | 53 | 2,000 | 106,000 | ~5,900 |

So $1M ARR needs **all** of these to be true:
1. **Average retained usage of at least $2,000–6,000/month per customer.** The tool must attract teams with real bills; hobbyists add traffic but no revenue.
2. **About 1,500–6,000 reports a month** sustained, not just a launch spike. That means news-driven posts on every price change, plus the share loop.
3. **Customers stay 12+ months** and grow usage. Expansion matters more than new logos.
4. **The gateway channel works,** because it is the cheapest and highest-converting source.

The biggest risk is assumption 1. If most TokenTrim users spend under $1,000/month, it becomes a well-liked free tool that doesn't move Meterline's revenue. The first 200 reports' savings bands will tell us quickly (see METRICS.md).
