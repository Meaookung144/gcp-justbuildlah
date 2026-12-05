# Just Build Lah (Gemini 4) · Gavel & Finals Pitch Playbook

> **Date:** Saturday, 5 Dec 2026 · **Submit Window:** 3:30–4:00 PM SGT (Target **3:45 PM**) · **Open Mic:** 4:00 PM (DevSpace) · **Live Finals:** 5:00 PM (Everest, 3 min strict, no Q&A)  
> **Core Rule:** Zero title slides. Zero `"Hi everyone, today we built..."`. Start every video and live stage demo **on the live `asia-southeast1.run.app` screen** with the real input or result already visible.

---

## 1. Top 3 Candidate Playbooks (0:00–0:10 Hook + 2:50 Demo Beat Sheet)

### Candidate A: **FixProof (BugReplay)**
- **Best Track & Special Awards (Max 2):** Technical Developers · **Best Use of Managed Agents** + **Best Use of Gemini 4**
- **Finals Judge Magnet:** Philipp Schmid (Managed Agents + security gate), Fahim Surani / Arize AI & swyx (closed-loop test verification), Yangshun Tay & DeepMind DevX (real dev workflow).

#### Exact 0:00–0:10 Hook (No Title Slide!)
- **On-Screen Visual (0:00):** Full-screen browser showing the live Cloud Run URL (`fixproof-*.asia-southeast1.run.app`) with a split view: left side playing a 15-second broken checkout screen recording frozen at `00:07.4` with a red box around a `$0.00` total bug; right side showing a green `Tests Passed (4/4)` verified diff badge. Cursor hovers over **"Try 1-Click Sample Bug"**.
- **Spoken Word (24 words · ~9 sec):**
  > *"FixProof turns any 15-second bug screen recording into a sandbox-verified pull request—with before-and-after visual proof. Watch what happens when I drop this broken checkout clip."*

#### Tight 2:50 Demo Video Beat Sheet (Mapped to All 4 Criteria)

| Time | Beat | On-Screen Action | Spoken Script / Key Point | Judging Criterion Hit |
| :--- | :--- | :--- | :--- | :--- |
| **0:00–0:10** | **10s Hook** | Live `asia-southeast1.run.app` visible; click **"1-Click Sample Broken Checkout"** while recording plays. | Deliver verbatim hook above. Zero intro slide. | **Wow Factor** + **Execution** |
| **0:10–0:45** | **Multimodal Pinpointing** | Live pipeline strip lights up Stage 1: `Gemini 4 Neon (Video + Audio)`. Timeline scrubs directly to `00:07.4`, highlighting the exact UI frame + user's spoken complaint. | *"First, Gemini 4 Neon inspects the raw video frames and voiceover natively—no manual bug steps—and pinpoints the exact failure at 7.4 seconds."* | **1. Use of Gemini & Google Services** |
| **0:45–1:30** | **Sandbox Fix + Wow Moment** | Stage 2 lights up: `Managed Agents Remote Linux Sandbox`. Stream real sandbox logs: clone repo → write failing test (`FAIL: expected $48.50, got $0.00`) → patch code → re-run (`PASS 4/4`) → side-by-side **Before vs After** screenshot/replay pops open. | *"Instead of guessing a code snippet, a Managed Agent spins up an isolated cloud Linux sandbox, reproduces the failure with a real test, patches the bug, and proves the fix visually."* | **1. Use of Gemini & GCP** + **4. Wow Factor** |
| **1:30–2:10** | **"How We Checked It"** | Open the **"Verification Trace"** drawer: show failing-test-before vs passing-test-after logs, schema/AST check, and click **"Test Unexpected Input"** (e.g., blurry recording with no audio or non-reproducible bug → app flags `Needs Reproduction Info` instead of hallucinating a patch). | *"Our hardest engineering problem was stopping hallucinated patches. Every fix must fail a reproduction test first and pass it after—and if the bug can't be reproduced, the agent refuses to guess."* | **2. Technical Merit** |
| **2:10–2:35** | **Human Approval Gate & Real Output** | Show the clean unified diff + **Human Approval Gate** (`Approve & Copy PR / Open Draft PR`). Click approve → PR markdown summary + patch ready to ship. Highlight Cloud Run `asia-southeast1` + server-side secrets badge. | *"Nothing touches GitHub without a human click—credentials stay server-side on Cloud Run in Singapore."* | **3. Execution** + **Security Boundary** |
| **2:35–2:50** | **Everyday Payoff** | Zoom back to the green Before/After proof card with GitHub & Cloud Run link visible. | *"From a 15-second screen rant to a test-proven fix in under a minute. Try the live sample link right now on Cloud Run."* | **3. Execution** + **4. Wow Factor** |

- **Live Finals Note (5:00 PM · 2:45 target):** Pre-warm the Managed Agent sandbox or have a cached replay toggle ready *only* as a fallback if Wi-Fi drops, while running live first. Explicitly call out *"Interactions API remote sandbox + credential boundary"* for Philipp Schmid and *"reproduce-fail-then-pass eval loop"* for Fahim Surani.

---

### Candidate B: **DialekCare (KopiBridge)**
- **Best Track & Special Awards (Max 2):** Prompt Builders OR Technical Developers · **Best Use of Gemini Audio** + **Best Use of Gemini 4**
- **Finals Judge Magnet:** Gabby Ong (everyday human problem), Thor Schaeff (native audio/Live API craft), Fahim Surani (cross-modal discrepancy verification), swyx (memorable SG story).

#### Exact 0:00–0:10 Hook (No Title Slide!)
- **On-Screen Visual (0:00):** Live Cloud Run URL (`dialekcare-*.asia-southeast1.run.app`) showing a split Care Card: top-left waveform of a Hokkien/Singlish clinic recording + photo of a Singapore polyclinic pill bottle; center flashing a crisp red banner: **`⚠️ DOSAGE MISMATCH: Audio says "half tablet" [00:18] vs Label says "1 tablet"`**.
- **Spoken Word (25 words · ~9.5 sec):**
  > *"DialekCare turns a messy Hokkien or Singlish doctor recording and prescription photo into a verified care card—and catches dangerous dosage mismatches before anyone takes a pill."*

#### Tight 2:50 Demo Video Beat Sheet (Mapped to All 4 Criteria)

| Time | Beat | On-Screen Action | Spoken Script / Key Point | Judging Criterion Hit |
| :--- | :--- | :--- | :--- | :--- |
| **0:00–0:10** | **10s Hook** | Live `asia-southeast1.run.app` open; click **"1-Click Sample Polyclinic Visit (Hokkien/Singlish + Pill Label)"**. | Deliver verbatim hook above. Frame explicitly as a **caregiver translation & discrepancy checker** (not a medical diagnosis bot). | **Wow Factor** + **Execution** |
| **0:10–0:50** | **Native Audio Grounding + Wow Moment** | Stage 1 lights up: `Gemini 4 Audio`. Bilingual large-print schedule (English + Chinese/Dialect notes) populates with `[MM:SS]` badges. **Click the `[00:18]` badge** — the exact 3-second clip of the doctor/parent's voice plays cleanly out loud. | *"Gemini 4 Audio listens natively to Singlish and Hokkien—preserving hesitation cues and anchoring every single instruction to an exact timestamp. Tap any line to hear the doctor's actual voice."* | **1. Use of Gemini & Google Services** + **4. Wow Factor** |
| **0:50–1:35** | **Cross-Modal Contradiction Check ("How We Checked It")** | Stage 2 lights up: `Gemini 4 Neon Cross-Modal Verifier`. App highlights the photographed pill bottle text (`1 tablet twice daily`) next to the audio transcript (`half tablet after breakfast at 00:18`) and raises a red **Discrepancy Alert** with confidence + verification trace. | *"Translation alone isn't safe. Our hard technical check cross-verifies spoken audio against the photographed pill label—flagging any dosage or timing conflict immediately so the family calls the clinic."* | **2. Technical Merit** |
| **1:35–2:10** | **Edge Case + Gemini Live Q&A** | Show an **Unexpected Input** test (noisy clinic background / muffled mumble → app marks `"Unclear — Confirm with Pharmacist"` instead of guessing). Then tap **Ask via Gemini Live Voice** and ask aloud: *"Can Ah Ma take this before breakfast?"* → instant sub-second voice answer grounded in the card. | *"When audio is muffled, it refuses to guess and flags 'Confirm with Pharmacist.' Caregivers can also ask hands-free follow-up questions over Gemini Live."* | **2. Technical Merit** + **1. Use of Gemini** |
| **2:10–2:35** | **Human Approval Gate & Shareable Card** | Click **"Review & Confirm Care Card"** (caregiver verifies the flagged mismatch) → generates a clean, printable/WhatsApp-ready large-print Morning/Night schedule served from Cloud Run (`asia-southeast1`). | *"A caregiver reviews and confirms every flagged line before sharing the large-print schedule with the family chat."* | **3. Execution** |
| **2:35–2:50** | **Everyday Payoff** | Show the finished large-print bilingual schedule with audio replay chips. | *"No more lost clinic instructions across generations. Every line is verified, replayable, and ready in 15 seconds on Cloud Run."* | **3. Execution** + **4. Wow Factor** |

- **Live Finals Note (5:00 PM · 2:45 target):** Make sure laptop audio is plugged into stage HDMI/aux and tested—playing the 3-second real Hokkien/Singlish voice clip when tapping a card is an instant crowd/judge hush moment.

---

### Candidate C: **ContractGuard SG**
- **Best Track & Special Awards (Max 2):** Technical Developers OR Prompt Builders · **Best Use of Managed Agents** + **Best Use of Gemini 4**
- **Finals Judge Magnet:** Philipp Schmid (Managed Agents Python sandbox + human approval gate), Fahim Surani (deterministic math + verbatim quote verification), Divya Gehlot (bulletproof Cloud Run), Oleg Kurochka / Yangshun Tay (universal Singapore pain point).

#### Exact 0:00–0:10 Hook (No Title Slide!)
- **On-Screen Visual (0:00):** Live Cloud Run URL (`contractguard-*.asia-southeast1.run.app`) showing a Singapore Condo Tenancy Agreement / Renovation Quote on the left with a yellow highlighted clause, and a live Python sandbox panel on the right flashing **`$1,420.00 HIDDEN OVERCHARGE FOUND (9% GST + Duplicate Line Item)`**.
- **Spoken Word (25 words · ~9 sec):**
  > *"ContractGuard audits any Singapore lease or renovation quote in 30 seconds—using a live code sandbox to catch hidden overcharges and draft your counter-offer before you sign."*

#### Tight 2:50 Demo Video Beat Sheet (Mapped to All 4 Criteria)

| Time | Beat | On-Screen Action | Spoken Script / Key Point | Judging Criterion Hit |
| :--- | :--- | :--- | :--- | :--- |
| **0:00–0:10** | **10s Hook** | Live `asia-southeast1.run.app` open; click **"1-Click Sample SG Reno Quote / Condo TA"**. | Deliver verbatim hook above. Zero intro slide. | **Wow Factor** + **Execution** |
| **0:10–0:45** | **Multimodal Clause Extraction** | Stage 1 lights up: `Gemini 4 Neon`. PDF/photo pages parse into structured risk cards (Diplomatic Clause, Aircon Servicing, Deposit Forfeiture, Fee Table), each linked to a **verbatim quote + page anchor**. | *"Gemini 4 Neon reads messy scanned PDFs and extracts every fee, GST line, and risky Singapore lease clause—anchored to the exact verbatim substring on the page."* | **1. Use of Gemini & Google Services** |
| **0:45–1:30** | **Sandbox Math Audit + Wow Moment** | Stage 2 lights up: `Managed Agents Python Sandbox`. Live code execution panel recalculates subtotal, 9% GST, duplicate hack-and-haul line item, and pro-rata penalty—catching **`$1,420.00` in hidden overcharges** that LLMs routinely miss in pure text. | *"LLMs are bad at arithmetic, so we hand the extracted numbers to a Managed Agent cloud Python sandbox. It deterministically audits every subtotal, 9% GST formula, and duplicate fee—catching a $1,420 overcharge instantly."* | **1. Use of Gemini & GCP** + **4. Wow Factor** |
| **1:30–2:10** | **"How We Checked It"** | Open **"Verification Trace"**: show (1) exact substring verifier (`100% of cited clauses matched verbatim in source PDF`), (2) Python exit code `0` formula breakdown, and (3) click **"Test Clean Standard CEA Lease"** → returns `0 Overcharges · Low Risk` (proving it doesn't false-alarm on clean contracts!). | *"Here's how we checked it: every quoted risk is substring-matched against the raw document so nothing is invented, math is proven in Python, and on a clean CEA lease it stays calm with zero false alarms."* | **2. Technical Merit** |
| **2:10–2:35** | **Human Approval Gate & Counter-Offer** | User toggles which 3 clauses to push back on → clicks **"Approve & Generate Counter-Offer"** → clean polite WhatsApp/email draft + downloadable redlined audit report appears (nothing sent automatically). | *"You pick exactly which clauses to negotiate—behind a human approval gate—and get a polite, ready-to-send counter-offer."* | **3. Execution** + **Security Boundary** |
| **2:35–2:50** | **Everyday Payoff** | Show side-by-side Savings Badge (`$1,420 saved`) + Counter-Offer ready to copy on live Cloud Run. | *"Every renter and homeowner in Singapore can now spot math traps and predatory clauses in 30 seconds before signing."* | **3. Execution** + **4. Wow Factor** |

- **Live Finals Note (5:00 PM · 2:45 target):** Highest reliability on live stage—**zero microphone risk**, zero external OAuth risk, and the live Python sandbox catching exact SGD dollar math plays brilliantly on the big Everest screen.

---

## 2. Crisp 0:00–0:10 Hooks for Backup Candidates (#4 & #5)

### Candidate D: **HawkerVoice Ops (StallFlow)** — *Best Use of Gemini Audio + Managed Agents*
- **On-Screen Visual (0:00):** Live Cloud Run kitchen board with two neon order tickets popping in (`Char Kway Teow — NO HUM, less oil, dabao`) and a clickable `[00:04]` audio chip glowing next to `NO HUM`, beside a live SGD daily total counter.
- **Spoken Hook (23 words · ~8.5 sec):**
  > *"HawkerVoice turns rapid-fire Singlish voice orders into verified kitchen tickets and PayNow reconciliation—completely hands-free, with one-tap audio proof on every modifier."*
- **Signature "How We Checked It":** Strict JSON order schema + clickable `[MM:SS]` audio replay on every allergen/modifier + Managed Agent Python script reconciling menu prices, inventory depletion, and PayNow totals (supplier restock draft behind Human Approval Gate).

### Candidate E: **ScamShield Live (CallVerify SG)** — *Best Use of Gemini Audio + Gemini 4*
- **On-Screen Visual (0:00):** Live Cloud Run call monitor with a waveform playing a spoofed `"MAS Officer"` voice, red coercion tags popping at `[00:09] Urgency/Secrecy` and `[00:14] PayNow Transfer Demand`, plus a green `.gov.sg` verification panel proving MAS never requests transfers.
- **Spoken Hook (24 words · ~9 sec):**
  > *"CallVerify listens to suspicious calls in real time, flags live coercion tactics at exact timestamps, and checks caller claims against official Singapore government records."*
- **Signature "How We Checked It":** Built-in A/B adversarial toggle (**Spoofed MAS Scam Call** → `HIGH RISK` vs **Legitimate Bank Verification Call** → `SAFE / LOW RISK`) + Google Search grounding locked to official `.gov.sg` sources + 1-tap safe hang-up script behind Human Approval Gate.

---

## 3. Ready-to-Fill Gavel Submission Package

### Gavel Portal Quick Reference (Hard Cutoff: 4:00 PM SGT Sharp!)
- **Prompt Builders Link:** `https://gavel-65labs.vercel.app/submit/x6k9hciyrcuazqv8zi3v05zkubrw1lgx`
- **Technical Developers Link:** `https://gavel-65labs.vercel.app/submit/q1pt8ilcys0qcsrsvc154re8kaz4wqqm`
- **⚠️ ONE-SHOT PERMANENT LOCK:** Once you click `"Submit project"`, Gavel **cannot be edited**. Target submitting at **3:45 PM SGT** after passing the Incognito Audit below.
- **Field Placement Rules:**
  - `Team name` (≤120 chars): Memorable brand + 4-word tagline (e.g., `FixProof — Sandbox-Verified Bug Fixes`).
  - `Project link`: Put your **Live Cloud Run URL** (`https://...asia-southeast1.run.app`) so Gavel's primary button opens your working app immediately.
  - `Demo video link`: YouTube (Unlisted/Public), Loom, or Google Drive (`Anyone with the link can view`), **≤ 3:00** (aim for **2:50**).
  - `Project description` (≤5,000 chars): Put **BOTH** Live Cloud Run URL and Public GitHub Repo URL on **Lines 1–2**, then mirror all 4 judging criteria verbatim.

### Copy-Paste `Project description` Template (Lines 1–2 Locked)

```markdown
🚀 LIVE CLOUD RUN APP: https://<your-service>.asia-southeast1.run.app
💻 PUBLIC GITHUB REPO: https://github.com/<your-handle>/<your-repo>

### Who It's For & What They Get
[App Name] helps [specific everyday user] [solve concrete painful problem] and walk away with [verified tangible output] in under 30 seconds.

### How to Test in 15 Seconds (No Login Required)
1. Open the live Cloud Run link above (`asia-southeast1`, zero sign-in or API key needed).
2. Click **"[1-Click Sample Demo]"** at the top of the page.
3. Watch the live pipeline stage badges complete -> click **"[Signature Wow Action, e.g., Verify Trace / Play Timestamp Clip / View Before-After]"** -> try the **"[Unexpected / Clean Edge-Case Sample]"** to verify zero hallucinations.

### 1. Use of Gemini & Google Services
- **Gemini Capabilities Used:** [e.g., Gemini 4 Neon (native video/audio/document analysis) + Managed Agents Interactions API (`environment="remote"`) / Gemini 4 Audio & Live API].
- **Where Gemini Handles the Hard Work:** [Exact step Gemini performs that static rules cannot — e.g., pinpointing bug frame at `00:07.4`, extracting Hokkien/Singlish timestamps, or parsing unstructured SG tenancy clauses].
- **Google Cloud Architecture:** Deployed on **Google Cloud Run (`asia-southeast1`)** with `--min-instances=1` (zero cold starts during judging), server-side secret isolation, and `/healthz` monitoring.

### 2. Technical Merit ("How We Checked It")
- **Hard Engineering Challenge Solved:** [One crisp sentence naming the exact failure mode — e.g., eliminating LLM math/patch/translation hallucinations].
- **Closed-Loop Verification:** [Deterministic verification built right into the UI — e.g., remote Linux sandbox failing-then-passing test / Python 9% GST & subtotal audit + verbatim substring matching / cross-modal audio-vs-label contradiction check].
- **Unexpected Input Handling:** Built-in **[Edge-Case / Adversarial Sample]** button proves graceful refusal or zero false alarms on messy/clean inputs.
- **Safety & Security Boundary:** All external actions (PR creation / sending counter-offers / sharing care schedules) sit behind an explicit **Human Approval Gate**; API keys never leave the server.

### 3. Execution (End-to-End Deployed Flow)
- Complete single-flow product from raw input (1-click sample OR custom upload/live input) -> live streaming pipeline status -> expandable **Verification Trace** -> final actionable output on live Cloud Run.

### 4. Wow Factor
- Watch **[0:XX]** in our demo video: [1 crisp sentence describing the unforgettable visual/audio moment and why it matters every day].
```

---

## 4. Max 2 Special Awards Selection Checklist

> **Gavel Rule:** The form allows **AT MOST 2** special prize checkboxes (`$500 USD` each). Never check an award for a shallow bolt-on—judges spot it immediately.

- [ ] **Only check 2 boxes maximum** (confirm cohesive pairing):
  - **FixProof (BugReplay):** `[x] Best use of Gemini 4` + `[x] Best use of Managed Agents`
  - **DialekCare (KopiBridge):** `[x] Best use of Gemini 4` + `[x] Best use of Gemini Audio`
  - **ContractGuard SG:** `[x] Best use of Gemini 4` + `[x] Best use of Managed Agents`
  - **HawkerVoice Ops:** `[x] Best use of Gemini Audio` + `[x] Best use of Managed Agents`
  - **ScamShield Live:** `[x] Best use of Gemini 4` + `[x] Best use of Gemini Audio`
- [ ] **Proof Check:** Does BOTH our demo video AND our `Project description` visibly demonstrate deep integration for *both* checked boxes?

---

## 5. Pre-Submit Incognito Audit (Run at 3:35 PM SGT — Before Clicking Lock!)

Open a brand-new **Incognito / Private** window (zero cached cookies, zero local `.env`) and verify every box:

### A. Live Cloud Run App (`https://...asia-southeast1.run.app`)
- [ ] Loads in **< 2 seconds** (`--allow-unauthenticated`, `--min-instances=1`, `--max-instances=5`, region `asia-southeast1`).
- [ ] **Zero login wall** and **zero "paste your Gemini API key" prompt**.
- [ ] **1-Click Sample Demo** completes end-to-end with zero console errors, zero 500s, and clean streaming progress states.
- [ ] **Verification Trace ("How We Checked It")** + **Unexpected/Edge-Case Sample** both work cleanly.
- [ ] Visible **"GitHub Repo"** link in the app header or footer.

### B. Public GitHub Repository
- [ ] Opens cleanly in Incognito (public, not 404/private).
- [ ] Root contains an OSI open-source `LICENSE` file (`MIT` or `Apache-2.0`).
- [ ] `README.md` puts the **Live Cloud Run URL** at the very top and mirrors the 4 judging criteria.
- [ ] Secret hygiene check passed (`git log -p` has **zero** `AIza...`, `GEMINI_API_KEY`, service account JSONs, or `.env` files).

### C. Demo Video URL
- [ ] Opens and plays immediately in Incognito (no `"Request access"` Google Drive gate!).
- [ ] Audio voiceover is loud, clear, and free of room echo; screen recording is crisp 1080p.
- [ ] **First 10 seconds** show the live app + hook immediately (zero title slide!).
- [ ] Total duration is **≤ 3:00** (target **2:45–2:55**).

### D. Final Gavel Form Check (Submit by 3:45 PM SGT!)
- [ ] Correct track URL used (**Prompt Builders** vs **Technical Developers**).
- [ ] Contact email matches event registration.
- [ ] Lines 1–2 of `Project description` contain both Live Cloud Run URL and Public GitHub Repo URL.
- [ ] At most **2** special prize checkboxes selected.

---

## 6. Open Mic Bonus Strategy (4:00 PM DevSpace · First 8 Slots = 3-Month Google AI Pro)

Between **4:00 PM and 5:00 PM SGT** while Prelims judges run Gavel pairwise matchups, the **first 8 presenters** to do a 3-minute community lightning demo in **DevSpace** each win a **3-month Google AI Pro subscription**.

### How to Lock a Top-8 Slot (Zero Stress)
1. **Claim Early (2:30 – 3:15 PM):** Walk up to a DevSpace mentor/organizer during the afternoon sprint and say: *"We're deploying on Cloud Run by 3:30 and would love to grab one of the first 8 Open Mic lightning demo slots at 4:00 PM—can you put our team name down now?"*
2. **Submit Gavel by 3:45 PM Sharp:** Never risk missing the 4:00 PM Gavel lock for Open Mic. Lock Gavel at 3:45 PM, then walk straight to the DevSpace stage area by **3:50 PM** with your laptop awake.
3. **Stage-Ready Browser Setup:** Have **two tabs open** at 125% browser zoom (dark/high-contrast readable from the back row):
   - Tab 1: Your live `asia-southeast1.run.app` (already loaded, 1-Click Sample ready to fire).
   - Tab 2: Your recorded 2:50 demo video paused at `0:00` as an instant zero-panic fallback if HDMI/Wi-Fi glitches.
4. **Use Open Mic as Your Live Finals Dress Rehearsal (2:30 Lightning Flow):**
   - `0:00–0:10`: Verbatim 10-second hook on the live app.
   - `0:10–1:30`: Run the 1-Click Sample live + trigger the signature **Wow Moment** (loud voice clip / live sandbox diff / `$1,420` math catch).
   - `1:30–2:15`: Flash the **"How We Checked It"** Verification Trace + Human Approval Gate.
   - `2:15–2:30`: Close with everyday impact + *"Try it right now on Cloud Run!"*
   - *Bonus Payoff:* Prelims judges and mentors often walk past DevSpace—a crisp, confident Open Mic demo builds instant buzz AND shakes off nerves before the 5:00 PM Everest Finals stage!
