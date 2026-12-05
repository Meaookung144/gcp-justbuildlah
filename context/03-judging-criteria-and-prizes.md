# 03 · Judging Criteria, Gavel Mechanics, Judges & Prizes

---

## The 4 Official Judging Criteria

Specified directly on the official participant guide and organizer briefing deck:

### 1. Use of Gemini and Google Services
- **Official Prompt:** *"Show which part Gemini handles and how the services support it."*
- **How to Score High:**
  - Make the boundary unmistakable: show raw input → what Gemini reasons/extracts/generates/executes → how Cloud Run (and other Google services like Managed Agents, Live API, Cloud Storage, Firestore, etc.) serves it reliably.
  - Leverage capabilities unique to Gemini 4 (e.g., native multimodal audio/video timestamp grounding, configurable thinking budgets, Live bidirectional voice, or Managed Agents sandbox execution) rather than generic text completion.

### 2. Technical Merit
- **Official Prompt:** *"Explain a hard part you got working and how you checked it."*
- **Organizer Guidance:** *"An example of technical merit is showing how you verify a result or handle an unexpected input."*
- **How to Score High:**
  - Build explicit **verification / anti-hallucination / grounding checks** into the pipeline (e.g., structured schema validation, source citation/timestamp linking back to original audio/video/document, confidence checks, deterministic sandbox verification, or graceful fallback on adversarial/messy inputs).
  - Document and highlight **one specific engineering challenge** you solved and how you tested/verified it in both your `Project description` and demo video.

### 3. Execution
- **Official Prompt:** *"Run the core task all the way through on the deployed project."*
- **Organizer Guidance:** *"Show one working flow, and make it clear where Gemini helps and what the user can do when it works... Polish can come through in execution."*
- **How to Score High:**
  - Ship **one complete, rock-solid end-to-end user flow** on live Cloud Run rather than 5 half-broken tabs.
  - Zero friction for judges: include a **"Try Sample Input / Demo Mode"** button right on the landing screen so judges can experience the live working Cloud Run app in seconds alongside custom input upload.
  - Fast latency, clear loading states/streaming feedback, responsive UI, zero console/500 errors.

### 4. Wow Factor
- **Official Prompt:** *"Show the surprising or memorable moment, and why it matters."*
- **How to Score High:**
  - Design one visceral "aha!" interaction where the output feels magical yet genuinely useful (e.g., tapping a translated line to hear the grandparent's exact voice clip at that timestamp; holding a physical object to a webcam to drive a live world; replaying a before/after UI bug fix pinpointed to the exact video frame).

---

## Two-Round Judging Format & Gavel Pairwise Review

### Round 1: Prelims (4:00 PM – 5:00 PM SGT)
- **Platform:** **Gavel** (`gavel-65labs.vercel.app`) — *Pairwise comparison judging*.
- **Separate Pools:** Prompt Builders (Novice) and Technical Developers (Builder) are judged in separate pools.
- **How Pairwise Review Works:**
  - 10 Prelim Judges evaluate projects head-to-head (`Project A vs Project B`) asynchronously between 4:00 PM and 5:00 PM using your **3-minute video**, **live Cloud Run URL**, **public GitHub repo**, and **Project description**.
  - Because judges review dozens of matchups in 60 minutes:
    1. **Your video's first 10 seconds** must immediately hook them with *who it's for + what they get + live result on screen*.
    2. **Your Cloud Run app** must load immediately (avoid cold-start crashes; set `min-instances=1` during 3:30–6:00 PM if budget allows—costs pennies on `$50` credits!).
    3. **Your GitHub README & Gavel description** must clearly call out the 4 criteria (*Gemini role, Hard technical verification, End-to-end flow, Wow moment*).

### Round 2: Live Stage Finals (5:00 PM – 5:45 PM SGT)
- **Shortlist:** Up to **5 finalists per track** (up to **10 teams total**) present live on one stage in Everest.
- **Timing:** **Strict 3-minute live pitch & demo** *(Note: The live participant web guide states "3 minutes each, no Q&A", while one slide template notes 2m Q&A—prepare a tight, self-contained 2m45s live pitch+demo that wins without needing Q&A, plus crisp 20s answers ready if judges ask questions).*

---

## Prize Pool Breakdown (`$6,500 USD` + Perks)

### Track Prizes (`$5,000 USD`)
| Track | Placement | Prize |
| :--- | :--- | :--- |
| **Prompt Builders** (Novice Track) | 1st Place | **`$1,500 USD`** |
| **Prompt Builders** (Novice Track) | Runner-Up | **`$1,000 USD`** |
| **Technical Developers** (Builder Track) | 1st Place | **`$1,500 USD`** |
| **Technical Developers** (Builder Track) | Runner-Up | **`$1,000 USD`** |

### Special Awards (`$1,500 USD` — Cross-Track)
> **CRITICAL GAVEL RULE:** On the Gavel submission form, teams can select **AT MOST 2** special prize categories (`"Choose up to 2 tracks."`). Pick the 2 where your integration is deepest, not superficial!

| # | Special Award Category | Prize | Core Focus |
| :--- | :--- | :--- | :--- |
| **01** | **Best Use of Gemini 4** | **`$500 USD`** | Pushing Gemini 4 (`carbon`, `neon`, `argon`, `hydrogen`) reasoning, configurable thinking depth, 1M multimodal context, or planner-executor orchestration. |
| **02** | **Best Use of Gemini Audio** | **`$500 USD`** | Native audio understanding (diarization, acoustic/emotion cues, timestamp grounding) or **Gemini Live API** (real-time voice, barge-in, affective dialog). |
| **03** | **Best Use of Managed Agents** | **`$500 USD`** | **Interactions API** + managed cloud Linux sandboxes, background execution, tool/MCP use, `AGENTS.md`/`SKILL.md`, and secure credential boundaries. |

### Non-Cash Tiers & Perks
- **Open Mic Bonus (4:00 – 5:00 PM in DevSpace):** The **first 8 presenters** doing a 3-minute community lightning demo each win a **3-month Google AI Pro subscription** (tell a mentor early to claim a slot!).
- **Gold Tier (Slide Deck):** Up to 30 standout demos & zero-to-one stories (15 per track) recognized with 3-month Google AI Pro subscriptions.
- **Silver Tier (Everyone):** Official Google DeepMind / event T-shirt for all participants + Cap upon completing `goo.gle/justbuildlah-survey` (pickup 5:00 – 6:15 PM at Level 2 counter).

---

## Official Judges Roster

### Prelims Judges (4:00 PM – 5:00 PM)
1. **Ivan Leo** — Developer Experience Engineer, Google DeepMind
2. **Thor Schaeff** — Developer Experience Engineer, Google DeepMind
3. **Gabby Ong** — Senior DevX Engineer, Google DeepMind
4. **Kingston Kuan** — Co-founder, Hebbian Robotics
5. **Heng Hong Lee** — Co-founder, Lightsprint (YC 2026)
6. **Oleg Kurochka** — Senior Product Manager, Airwallex
7. **Yangshun Tay** — Founder, GreatFrontEnd
8. **Lai Fong Leong** — Google Developer Expert (AI & Cloud)
9. **Ryan Foo** — Go-to-Market, Hud AI (YC 2025)
10. **Parantak Singh** — Research Engineer, Exa

### Finals Judges (5:00 PM – 5:45 PM)
1. **Philipp Schmid** — Developer Experience Engineer, Google DeepMind *(Lead evangelist for Managed Agents & Interactions API)*
2. **Thor Schaeff** — Developer Experience Engineer, Google DeepMind
3. **Gabby Ong** — Senior DevX Engineer, Google DeepMind
4. **Shawn Wang (swyx)** — Co-founder, AI Engineer; Editor & Co-host, Latent Space
5. **Divya Gehlot** — Google Developer Expert (Cloud — *delivered the Cloud Run deployment talk*)
6. **Fahim Surani** — APJ Head of Solutions Architecture, Arize AI *(AI observability, tracing, & evals expert!)*

> **Strategic Insight on Finals Panel:** Look at who sits on Finals:
> - **Philipp Schmid** cares deeply about clean agentic architecture, Managed Agents / Interactions API, and security boundaries.
> - **Divya Gehlot** cares that your Cloud Run deployment is real, clean, and production-sane.
> - **Fahim Surani (Arize AI)** & **swyx** care deeply about **evals/verification ("how you checked it")**, latency, UX polish, and moving beyond naive prompt wrappers!
