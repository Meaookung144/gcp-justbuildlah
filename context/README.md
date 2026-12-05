# JustBuildLah with Gemini 4 for Everyone — Context & Research Hub

> **Official Event Guide:** https://justbuildlah-gemini4-507050402994.asia-southeast1.run.app/ (`goo.gle/justbuildlah`)  
> **Organizer:** Google · Google DeepMind · 65labs  
> **Date & Time:** Saturday, 5 December 2026 · 8:30 AM – 6:30 PM SGT  
> **Venue:** Google Singapore (Level 3, Blk 80 Pasir Panjang Rd, Mapletree Business City, Singapore 117371)

This `context/` folder contains all extracted rules, judging criteria, prize breakdowns, technical research, past winning patterns, and submission requirements for **JustBuildLah with Gemini 4 for Everyone**.

---

## Directory Index

| File | Contents |
| :--- | :--- |
| [01-event-overview-and-schedule.md](./01-event-overview-and-schedule.md) | Full SGT timeline, hard deadlines, Cloud credits (`$50`), venue rooms, Wi-Fi, and logistics. |
| [02-rules-and-anti-patterns.md](./02-rules-and-anti-patterns.md) | Mandatory compliance rules (Cloud Run, Gemini, open-source license, secret hygiene) + explicit **ideas to avoid**. |
| [03-judging-criteria-and-prizes.md](./03-judging-criteria-and-prizes.md) | The 4 official judging criteria, Gavel pairwise judging mechanics, Prelims & Finals judge rosters, and `$6,500 USD` prize breakdown. |
| [04-tracks-and-special-awards-research.md](./04-tracks-and-special-awards-research.md) | Track comparison + technical deep dives on **Gemini 4**, **Gemini Audio / Live API**, **Managed Agents**, and past winning builds. |
| [05-submission-and-demo-playbook.md](./05-submission-and-demo-playbook.md) | Exact Gavel form schema (including the **one-shot lock** and **max 2 special prizes** rule), Cloud Run checklist, and 3-minute demo script. |
| [06-project-brief-template.md](./06-project-brief-template.md) | Working scratchpad to lock in our problem, target user, Gemini 4 architecture, and demo flow before coding. |
| [07-gemini4-apis-and-cloud-run-reference.md](./07-gemini4-apis-and-cloud-run-reference.md) | Verified Gemini 4 model routing (`hydrogen`/`neon`/`carbon`/`live`), Managed Agents Interactions API (`v1beta`) code snippets, verification patterns, and `asia-southeast1` Cloud Run deploy commands. |
| [08-winning-ideas-and-strategy.md](./08-winning-ideas-and-strategy.md) | Top 5 podium-caliber project proposals mapped to the 4 criteria, judge panel, blacklist compliance, and 2-award strategy, plus today's sprint schedule. |
| [09-deep-judging-criteria-scorecard.md](./09-deep-judging-criteria-scorecard.md) | Deep operational rubric (Fail vs. Average vs. Podium-Winner) for all 4 judging criteria, Gavel pairwise mechanics, judge-by-judge lens (Prelims + Finals), and pre-ship 40-point scorecard. |
| [10-scout-verdict.md](./10-scout-verdict.md) | Idea & Strategy Scout's ranked stress-test of all 5 candidates + 2 wildcards (including `ShipGate`), trap checks, and final top picks by track. |
| [11-tech-blueprint.md](./11-tech-blueprint.md) | Copy-paste technical blueprint for Stack A (Managed Agents + Gemini 4), Stack B (Gemini Audio / Live API), single-container Cloud Run `asia-southeast1` deploy, and `$50` quota guardrails. |
| [12-builder-scaffold-plan.md](./12-builder-scaffold-plan.md) | 4-hour reusable full-stack scaffold & UX plan (Vite + React + Express single container, 1-Click Sample Demo, Pipeline Strip, Verification Trace, Human Approval Gate). |
| [13-demo-hooks-and-pitch.md](./13-demo-hooks-and-pitch.md) | 0:00–0:10 hooks, 2:50 demo video beat sheets, Gavel pairwise submission templates, and 4:00 PM Open Mic / 5:00 PM Finals stage pitch playbook. |
| [14-prompt-builders-deck-full-context.md](./14-prompt-builders-deck-full-context.md) | Complete extraction of all 63 slides, speaker notes, image slides, and links from the official Prompt Builders deck. |
| [15-govtech-research-th-vs-sg.md](./15-govtech-research-th-vs-sg.md) | Cross-country GovTech research (Thailand, Taiwan, Estonia vs. Singapore gaps) and top 3 Civic/GovTech project blueprints. |

---

## Critical Deadlines & Links At-a-Glance

- **10:35 AM SGT:** Claim `$50` Google Cloud Credits (`goo.gle/justbuildlah-credits` — use personal Gmail)
- **10:45 AM – 3:30 PM SGT:** Build Sprints (Lunch 12:00 – 1:00 PM)
- **3:30 PM – 4:00 PM SGT:** Deploy & Submit Window (**Hard cutoff at 4:00 PM SGT sharp**)
  - **Prompt Builders Submit:** https://gavel-65labs.vercel.app/submit/x6k9hciyrcuazqv8zi3v05zkubrw1lgx
  - **Technical Developers Submit:** https://gavel-65labs.vercel.app/submit/q1pt8ilcys0qcsrsvc154re8kaz4wqqm
- **4:00 PM – 5:00 PM SGT:** Async Prelims Judging + Managed Agents AMA (Everest) / Open Mic 3-min Demos (DevSpace — first 8 presenters win 3-month Google AI Pro!)
- **5:00 PM – 5:45 PM SGT:** Live Stage Finals (Top 5 per track = up to 10 teams, 3-minute live demo)

## Non-Negotiable Requirements Checklist

- [ ] **Built from scratch today** (Sat 5 Dec 2026) solo or in a pair
- [ ] **Powered by Gemini** (Gemini 4 models / Audio / Managed Agents)
- [ ] **Deployed live on Google Cloud Run** (publicly accessible without login friction)
- [ ] **Public Open-Source GitHub Repository** with an approved open-source license (e.g., MIT / Apache-2.0) and **zero API keys/secrets**
- [ ] **Demo Video (up to 3 minutes)** accessible publicly (incognito-tested)
