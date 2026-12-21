# Metrics

TokenTrim is a tool most people use a few times a year: when the bill jumps, before a budget review, or when a new model launches. Daily active users would reward the wrong thing. What matters is whether it finds teams with real money to save and gets them talking to Meterline.

## North Star: qualified reports per week

**A qualified report is one that shows over $1,000/month in savings and ends with an email, a share link or a booked call.**

Why this one:
- **It counts value delivered.** The user learned something worth acting on, and did something with it (saved, shared or asked for help).
- **It's where Meterline's revenue starts.** Every customer in UNIT_ECONOMICS.md comes from a qualified report. Reports under $50 savings are honest and useful, but they don't fund the tool.
- **It moves weekly,** so it can guide decisions. Paying customers lag by weeks or months.

## Three input metrics

1. **Report completion rate** (reports ÷ landing visitors). Measures whether the form and the AI box are easy enough. If people leave at "input tokens", the intake isn't doing its job.
2. **Qualified share** (reports with over $1,000/month savings ÷ all reports). Measures whether we're reaching the right audience. A viral post among hobbyists raises traffic and lowers this.
3. **Action rate on qualified reports** (email, share or call ÷ qualified reports). Measures whether people trust the result enough to act on it. Every person I interviewed set a condition before they'd trust a tool like this.

North Star ≈ visitors × completion rate × qualified share × action rate, so each input points to a different fix: UX, distribution or trust.

## What I'd instrument first

Cookie-free events (e.g. Vercel Analytics or PostHog without personal data), keyed by savings band, never by email:

| Event | Properties |
|---|---|
| `report_generated` | savings band, number of lines, used AI intake (yes/no) |
| `intake_result` | success, or the failure reason (timeout, invalid output, cap reached) |
| `share_created` / `share_viewed` | savings band, plus referrer for views |
| `lead_submitted` | kind (report email / call / price alert), savings band |

After `report_generated`, `share_viewed` comes first: it shows whether the share loop brings in new users.

## What would make me change direction

- **After 500 reports, under 10% are qualified:** the audience is wrong (hobbyists, not funded teams). Change the channel: go to engineering-manager communities and the Meterline gateway, away from broad social posts.
- **Qualified share is fine, but under 2% of qualified reports book a call:** people believe the savings but don't want help. Test a lighter next step, such as "send this to your finance team" or a self-serve Meterline trial instead of a sales call.
- **AI intake fails more than 15% of the time,** or reports built from it get edited heavily: the AI is adding friction, not removing it. Make the form the default and offer the AI box as a shortcut.
