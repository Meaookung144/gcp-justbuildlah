# 09 · Deep Judging Criteria Breakdown, Rubric Scorecard & Judge Lens

> **Purpose:** Turn the 4 official JustBuildLah judging criteria + Gavel pairwise judging + the exact Prelims/Finals judge panel into an actionable engineering and product rubric we grade every feature against before shipping.

---

## 1. The 4 Official Criteria — Fail vs. Average vs. Podium-Winner

### Criterion 1: Use of Gemini and Google Services
- **Official Rubric:** *"Show which part Gemini handles and how the services support it."*

| Level | What It Looks Like | Score Impact |
| :--- | :--- | :--- |
| **Fail / Weak** | Generic chat wrapper where any LLM could be swapped in invisibly; unclear what Gemini does vs hardcoded UI; not truly running on Cloud Run. | Loses pairwise matchups immediately |
| **Average** | Single prompt call to Gemini returning text; deployed to Cloud Run with default cold-start config. | Mid-pack; unlikely to reach Top 5 Finals |
| **Podium Winner** | **Unmistakable Gemini 4 native advantage** (native audio/video timestamp grounding, `gemini-4-live` 0.39s voice, `gemini-4-neon` + `gemini-4-hydrogen` planner–executor routing, or **Managed Agents Interactions API** remote cloud sandbox) + **Cloud Run (`asia-southeast1`)** with clean server-side secret isolation and visible UI attribution showing *exactly* which step Gemini handled and how GCP supports it. | Top 10% + Special Award contender (`$500` × 2) |

**Mandatory Engineering Proof:**
- Add a clean **"How Gemini Powers This"** or **Live Pipeline Strip** in the UI showing each stage in real time (e.g., `1. Gemini 4 Audio Timestamping → 2. Gemini 4 Neon Cross-Check → 3. Managed Agent Sandbox Verification → 4. Human Approval Gate`).

---

### Criterion 2: Technical Merit
- **Official Rubric:** *"Explain a hard part you got working and how you checked it."*  
- **Organizer Hint:** *"An example of technical merit is showing how you verify a result or handle an unexpected input."*

| Level | What It Looks Like | Score Impact |
| :--- | :--- | :--- |
| **Fail / Weak** | Blind LLM output dumped straight to the screen; hallucinates math/quotes; breaks or gives nonsense on messy inputs. | Penalized heavily by Arize AI / DeepMind / swyx |
| **Average** | Mentions prompt engineering or Zod/Pydantic JSON parsing without proving accuracy or handling failure modes. | Forgettable in Technical Developers track |
| **Podium Winner** | **Closed-loop verification visible in the product:** (1) Deterministic code/sandbox check (math, tests, regex/quote match) that catches LLM mistakes; (2) Exact source grounding (`[MM:SS]` audio playback, video frame timestamp, or verbatim document anchor); (3) Built-in **unexpected/adversarial sample input** proving graceful handling (e.g., legitimate vs spoofed call, clean vs tricky invoice); and (4) **Human Approval Gate** before any external side effect. | Strong differentiator for Finals & Special Awards |

**Mandatory Engineering Proof:**
- Ship an expandable **"Verification Trace / How We Checked It"** panel right inside the app showing `Checks Passed`, `Confidence / Grounding Proof`, and deterministic verification output (think mini-Arize trace!).

---

### Criterion 3: Execution
- **Official Rubric:** *"Run the core task all the way through on the deployed project."*  
- **Organizer Hint:** *"Show one working flow, and make it clear where Gemini helps and what the user can do when it works... Polish can come through in execution."*

| Level | What It Looks Like | Score Impact |
| :--- | :--- | :--- |
| **Fail / Weak** | Requires login, OAuth, or pasting an API key; Cloud Run 500 error or 15s cold-start hang; 5 half-built tabs with mock buttons. | Instant elimination in Prelims |
| **Average** | Works end-to-end, but judge must hunt for a sample file or wait on a blank spinner with no progress feedback. | Loses head-to-head against smoother apps |
| **Podium Winner** | **Zero-friction Incognito experience:** Live `*.asia-southeast1.run.app` loads in `<2s` (`--min-instances=1`), has a prominent **"1-Click Sample Demo"** button right above the fold *plus* real custom upload/input, streams real-time progress states, has clean visual hierarchy (GreatFrontEnd-level polish!), and completes the full user job from raw input to final usable output. | Dominates Gavel pairwise review |

**Mandatory Engineering Proof:**
- Test the live Cloud Run URL in a fresh **Incognito browser** at 3:30 PM: can a stranger get from landing page → wow result in **≤ 15 seconds** with **1 click**?

---

### Criterion 4: Wow Factor
- **Official Rubric:** *"Show the surprising or memorable moment, and why it matters."*

| Level | What It Looks Like | Score Impact |
| :--- | :--- | :--- |
| **Fail / Weak** | Generic chatbot UI, standard analytics dashboard, or plain markdown summary block. | Fails "Go beyond vibe coding" thesis |
| **Average** | Nice dark-mode UI with animated cards, but the underlying capability feels like a normal ChatGPT wrapper. | Blends into 100+ other submissions |
| **Podium Winner** | **One visceral, unmistakable "aha!" moment tied directly to real everyday impact** (e.g., tapping a translated medication line plays the exact 3-second voice clip of the parent/doctor; live Managed Agent sandbox catches a hidden `$1,420` GST overcharge in Python; raw screen recording produces a test-verified code diff + Before/After replay). | Judges remember your project name in Finals voting |

---

## 2. How Gavel Pairwise Judging Works (and How to Win It)

Between **4:00 PM and 5:00 PM SGT**, Prelims judges do rapid head-to-head comparisons (`Project A vs Project B`) on Gavel using 4 artifacts:
1. **3-Minute Demo Video** (highest weight in the first 30 seconds!)
2. **Live Cloud Run App URL** (primary button in Gavel)
3. **Project Description** (up to 5,000 chars)
4. **Public GitHub Repo** (code, `README.md`, `LICENSE`, commit history)

### Pairwise Win Rules
- **Win the first 10 seconds:** Start the video on the **live working app** with input/result already visible—never waste 15 seconds on a title slide, team intro, or "Hi everyone today we built...".
- **Name your project memorably:** Judges discuss finalists by name at 5:00 PM (*"the HawkerVoice one"*, *"the FixProof sandbox one"*). Avoid bland names like *"AI Assistant Pro"*.
- **Mirror the 4 criteria headings verbatim** in both Gavel `Project description` and GitHub `README.md` so judges can check all 4 boxes in 20 seconds.
- **Zero broken links / zero cold starts:** Keep `--min-instances=1` on Cloud Run from **3:30 PM to 6:00 PM SGT** (costs pennies on `$50` credits and guarantees instant loads!).

---

## 3. Judge-by-Judge Lens (Who You Are Designing For)

### Finals Panel (5:00 PM – 5:45 PM SGT — 3-Minute Live Stage, No Q&A)
| Judge | Organization | What They Instinctively Look For | How We Win Their Vote |
| :--- | :--- | :--- | :--- |
| **Philipp Schmid** | Google DeepMind | **Managed Agents**, Interactions API (`v1beta`), `AGENTS.md`/`SKILL.md`, cloud sandboxes, **credential security boundaries** | Use real `client.interactions.create` + remote sandbox + explicit Human Approval Gate + server-side secrets |
| **Thor Schaeff** | Google DeepMind | Clean Gemini 4 developer experience, multimodal/Live API craft, shipping real usable tools | Show clean Gemini 4 model routing (`hydrogen` + `neon` / `live`) and smooth DX/UX |
| **Gabby Ong** | Google DeepMind | "Go beyond vibe coding" — solving a genuine everyday problem with polished 1→100 execution | Crystal-clear everyday user story + 1 complete end-to-end workflow |
| **Shawn Wang (swyx)** | AI Engineer / Latent Space | Non-wrapper AI engineering, model routing & latency awareness, punchy 3-minute storytelling | Sharp 10s hook, clear `0→1→100` architecture diagram, fast snappy demo |
| **Divya Gehlot** | Google Developer Expert (Cloud) | Production-sane **Google Cloud Run** deployment (`asia-southeast1`, secrets hygiene, health checks) | Live `asia-southeast1.run.app`, `/healthz`, zero leaked keys, `--min-instances=1` |
| **Fahim Surani** | Arize AI (APJ Head of SA) | **Evals, observability, grounding, anti-hallucination verification** ("How We Checked It") | Built-in **Verification Trace UI** showing deterministic checks, confidence/grounding anchors & edge-case test |

### Prelims Panel Signals (4:00 PM – 5:00 PM SGT)
- **Yangshun Tay (GreatFrontEnd):** High bar for **frontend UX clarity, layout polish, and interaction responsiveness**.
- **Oleg Kurochka (Airwallex), Heng Hong Lee (Lightsprint YC '26), Ryan Foo (Hud AI YC '25):** Sharp **product-market utility** — does a real person actually use this every day?
- **Parantak Singh (Exa), Kingston Kuan (Hebbian Robotics), Ivan Leo (DeepMind), Lai Fong Leong (GDE):** Real **grounding, retrieval/multimodal precision, and working technical depth**.

---

## 4. Special Awards Double-Dipping Rules (Max 2 Checkboxes!)

On Gavel, you can check **at most 2** special awards (`$500 USD` each):
- **Do NOT check a special award superficially** (e.g., tacking on a useless TTS button just to check `Best Use of Gemini Audio`). Judges immediately spot bolt-ons.
- **Pick ONE cohesive combo where both awards reinforce each other:**
  - **Combo 1 (`Gemini 4` + `Managed Agents`):** Gemini 4 multimodal analysis feeds a Managed Agent remote Linux sandbox that deterministically verifies & produces artifacts.
  - **Combo 2 (`Gemini 4` + `Gemini Audio`):** Gemini 4 Live / Native Audio timestamp grounding + Gemini 4 Neon cross-modal verification.
  - **Combo 3 (`Gemini Audio` + `Managed Agents`):** Hands-free voice/audio intake directly triggers Managed Agent sandbox reconciliation & action drafts.

---

## 5. Pre-Ship Self-Audit Scorecard (Score Out of 40 Before 3:30 PM)

Grade your build honestly at **2:45 PM SGT** before recording the demo video:

- [ ] **Use of Gemini & GCP (0–10):** Is Gemini 4 / Audio / Managed Agents clearly irreplaceable AND visually attributed? Is Cloud Run `asia-southeast1` live?
- [ ] **Technical Merit (0–10):** Can we point to ONE hard verified engineering check (sandbox math/tests, exact audio timestamps, cross-modal contradiction check, or adversarial edge-case test)?
- [ ] **Execution (0–10):** Does 1-Click Sample Demo finish end-to-end in `<20s` in Incognito with zero login, zero console errors, and crisp UI?
- [ ] **Wow Factor (0–10):** Will a tired judge remember our signature moment 30 minutes later?
- [ ] **Compliance Gate (Pass/Fail):** Built from scratch today? NOT on blacklist? Public GitHub repo with `MIT`/`Apache-2.0` `LICENSE`? Zero secrets in `git log -p`? Video ≤ 3:00? Submitted **before 4:00 PM SGT**?
