# Customer conversations

**How these happened:** on 17 Dec 2026 I sent the same five questions over text message to people I know who use LLM APIs at work, and they replied in their own time. These were written conversations, not 10–15 minute calls, so the answers are short. Quotes are copied exactly as written, typos included. People are identified by first initial only.

The five questions:
1. What do you use AI APIs (OpenAI / Claude / Gemini etc.) for at work?
2. Roughly how much does your team spend on them per month?
3. Has anyone checked whether a cheaper model would do the same job? Why or why not?
4. Do you use prompt caching or batch pricing?
5. If a free tool said "switch models and save 60%", what would make you trust it?

The first three are the people who decide or influence LLM spend. The last two are shorter notes.

---

## 1. S. — Backend developer, Pune
- **Company stage:** not asked
- **Monthly LLM spend:** about ₹60,000 (their estimate)
- **Uses:** summarising support tickets, and the company's help chatbot

**Quotes**
- "mostly summarising support tickets, plus our help chatbot"
- "not really .. it works, and no one's had time to test others"
- "caching yes, batch no"
- "run it on like 200 of our actual tickets and let me compare"

**Most surprising:** they already use caching but not batch, even though ticket summaries are exactly the kind of work that can wait. Nobody has re-tested models since launch because "it works". That's the inertia the brief describes, said in five words.

**What it changed:** confirmed that the form needs the "already using caching / batch" switches, so we don't claim savings they already have. Their trust test, real outputs on real inputs, is the live spot-check bonus feature, so it moves up my list for after the MVP. On the results page, every recommendation now says to test it on a sample of real requests before switching.

---

## 2. J. — Engineering manager, Bengaluru
- **Company stage:** not asked
- **Monthly LLM spend:** roughly ₹8 lakh
- **Uses:** KYC document extraction, plus the engineering team uses it for coding

**Quotes**
- "cheaper one was fine on clean PDFs, fell apart on bad scans"
- "both. batch for the overnight stuff"
- "show me accuracy on our messy cases"
- "tell me where the data goes, that's non-negotiable"

**Most surprising:** they had already tried a cheaper model and it failed, but only on the hard cases. A benchmark average hides exactly the inputs that matter to them. They also treat data handling as a gate, not a nice-to-have.

**What it changed:** two things. First, a privacy line right next to the plain-English box saying what is sent to the AI and that it isn't stored, plus a clear way to skip the AI and use the form. Second, recommendations for extraction get a warning to test on the messiest real inputs, not just typical ones. This is also why "must stay frontier" is an option per line, not one setting for the whole workload.

---

## 3. A. — CTO, Hyderabad
- **Company stage:** not asked
- **Monthly LLM spend:** ₹3–4 lakh, higher during exams
- **Uses:** answering student doubts and generating quizzes

**Quotes**
- "twice actually. quizzes moved to a cheaper model, maths stayed"
- "yes, caching + batch for quizzes"
- "tell me how you got the 60%"
- "are you getting a cut from anyone?"

**Most surprising:** "are you getting a cut from anyone?" They assume a free savings tool is secretly paid to push a vendor. Since TokenTrim really is a lead-generation tool for Meterline, hiding that would destroy trust the moment they found out.

**What it changed:** the results page will say plainly that the tool is built for Meterline, that Meterline sells discounted capacity, and that model recommendations don't depend on any provider deal. Meterline's 20% is shown as its own separate line, never mixed into the headline savings. "Tell me how you got the 60%" also confirmed showing the lever-by-lever breakdown and every assumption on the page. Their split (quizzes cheap, maths kept on a strong model) is exactly why the form works line by line.

---

## Shorter notes

**M. — Data analyst, Chennai** (team spend about ₹40,000/month; SQL help and drafting reports).
"no, client picked the vendor, so changing it means approvals and all that." "security review first. then show me a similar company that did it." *Changed:* the person using the tool often isn't the person who can approve a switch. The shareable report URL is the thing they'd forward to whoever signs off, so it has to make sense to someone who never filled in the form.

**C. — Content executive, Mumbai** (spend unknown, "maybe 15k? finance handles it"; ad copy, captions, translation).
"i just use what's there." On caching and batch: "sorry, what's that? haha." Trust: "if my senior okays it and the Marathi doesn't sound weird." *Changed:* they use AI daily but don't see or control the bill, so they aren't the target user; GTM focuses on engineers and engineering managers. Their answer is also a reminder that terms like "prompt caching" need a one-line plain-English explanation in the form.

---

## What I take from all five
1. **Trust comes from their own data, not our maths.** Three of five said some version of "show me on my cases".
2. **The tool has to be open about how it makes money.** One CTO asked directly.
3. **The reason teams don't switch is inertia and approvals, not ignorance of prices.** The report has to be easy to forward to a decision-maker.
