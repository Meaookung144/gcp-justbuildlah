# JustBuildLah (Gemini 4) · Idea & Judge-Fit Scout Verdict

> **Decision Window:** Lock idea & track before **10:35 AM SGT** (Cloud Credits drop) → Build Sprint **10:45 AM – 3:30 PM SGT** (~3h 15m net coding after lunch & deploy/video buffer) → **Hard Gavel Lock: 4:00 PM SGT**.  
> **Core Rule:** Ship **ONE** zero-friction, Incognito-proof end-to-end flow on `asia-southeast1` Cloud Run with unmistakable Gemini 4 + verifiable Technical Merit ("How We Checked It") + **2 cohesive Special Awards (`$500` × 2)**.

---

## 1. Executive Scorecard — All 5 Candidates + 2 Wildcards

| Rank / Concept | Type | Gemini & GCP | Tech Merit | 4-Hr Exec | Wow Factor | Total (/40) | Fatal Risk / Trap to Watch | Best 2 Gavel Special Awards |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Wildcard B: `ShipGate`** *(1→100 Vibe-Code Verifier)* | Wildcard | 9.5 | 10.0 | 9.5 | 9.0 | **38.0** | Must use Gemini 4 for logic/adversarial exploits so it doesn't feel like a static linter | `Managed Agents` + `Gemini 4` |
| **Wildcard A: `HandoverProof SG`** *(BTO/Rental Video Defect Auditor)* | Wildcard | 9.5 | 9.5 | 8.5 | 9.5 | **37.0** | Needs a crisp 20s sample room-walkthrough video recorded/staged early (`15m`) | `Managed Agents` + `Gemini 4` |
| **Option 2: `DialekCare`** *(KopiBridge)* | Candidate | 9.5 | 8.5 | 9.0 | 9.5 | **36.5** | Echoes *The Heirloom* slide + medical-advice adjacency; needs authentic Singlish/dialect sample clip | `Gemini Audio` + `Gemini 4` |
| **Option 4: `ContractGuard SG`** *(TA & Reno Sandbox Auditor)* | Candidate | 9.0 | 9.5 | 9.5 | 8.0 | **36.0** | **Zero chat UI!** Must look like a live Python audit ledger + redliner, never a "chat with PDF" wrapper | `Managed Agents` + `Gemini 4` |
| **Option 1: `FixProof`** *(BugReplay)* | Candidate | 9.5 | 9.5 | 7.0 | 9.5 | **35.5** | **Overlap with organizer slide #4** (*Debug UI*) + Playwright-in-sandbox can take 60–90s & flake | `Managed Agents` + `Gemini 4` |
| **Option 5: `ScamShield Live`** *(CallVerify SG)* | Candidate | 8.5 | 8.5 | 8.0 | 7.5 | **32.5** | Crowded SG hackathon trope + weak daily distribution (web app can't intercept live phone calls) | `Gemini Audio` + `Gemini 4` |
| **Option 3: `HawkerVoice Ops`** *(StallFlow)* | Candidate | 8.5 | 8.0 | 6.5 | 9.0 | **32.0** | Two stitched-together flows (POS + EOD accounting) + Live WebSocket mic risk in noisy room | `Gemini Audio` + `Managed Agents` |

---

## 2. Ruthless Stress-Test of the 5 Original Candidates

### 1. FixProof (BugReplay) — *High Ceiling, Medium-High Build & Slide-Overlap Risk*
- **Strengths:** Dream match for Finals judges (**Philipp Schmid** = Managed Agents; **Fahim Surani / swyx** = closed-loop test verification; **Yangshun Tay** = dev tool; **Thor / Gabby** = Gemini 4 video+audio).
- **Hidden Traps:**
  1. **Organizer Slide Overlap:** *"Debug UI From a Screen Recording"* is literally showcase #4 in the official briefing deck (`04-tracks-and-special-awards-research.md`). Multiple DevSpace teams will build variants of this today.
  2. **Sandbox Latency & Flakiness:** Running Playwright/Chromium inside an ephemeral remote Linux sandbox to capture Before/After screenshots can easily take 45–90 seconds or fail—lethal during a Prelims judge's 2-minute Gavel comparison.
- **How to Salvage if Picked:** Scope strictly to fast, zero-browser **logic/state/API bugs** (`node --test` / `pytest` in `<15s`), stream sandbox stdout live via SSE, and focus the Wow on **sandbox-proved patch + failing-to-passing test diff**.

### 2. DialekCare (KopiBridge) — *Strongest Emotional Hook & Prompt Builders Fit*
- **Strengths:** Deeply human Singapore daily utility; ultra-reliable 4-hour build (native Gemini 4 Audio timestamp JSON + HTML5 `<audio>` slice playback works 100% in Incognito with zero mic or sandbox flakiness).
- **Hidden Traps:**
  1. ***The Heirloom* Comparison:** Tap-to-hear-original-voice is the signature trick of *The Heirloom* (slide showcase #1). The **cross-modal spoken-audio vs. photographed pill-label contradiction check** is what separates DialekCare from a clone—make the red discrepancy card the hero!
  2. **Blacklist Adjacency:** Stay strictly positioned as a **caregiver transcription & cross-modal discrepancy checker** (never diagnosis or medical advice) and gate every action behind a *"Confirm with Pharmacist"* Human Approval Gate.
  3. **Sample Asset Quality:** Requires an authentic-sounding 30–40s Singlish/Mandarin/dialect clinic clip + matching pill label photo with a deliberate dosage mismatch. Robotic TTS will kill the emotional Wow.

### 3. HawkerVoice Ops (StallFlow) — *Fun Stage Energy, Highest Execution Risk*
- **Strengths:** Unmistakably Singaporean, funny on stage, great crowd energy.
- **Hidden Traps:**
  1. **Split-Brain Workflow:** Live rush-hour voice order intake (`Gemini Audio`) and end-of-day financial/inventory restock (`Managed Agents`) feel like **two separate apps** bolted together to check two award boxes.
  2. **Live Mic & WebSocket Trap:** Building bidirectional `gemini-4-live` 16kHz PCM AudioWorklet streaming + Cloud Run WebSocket proxy + Managed Agents in 3.5 hours is over-scoped, and live mics fail routinely in noisy 335-person halls or judges' silent Incognito laptops.

### 4. ContractGuard SG — *Safest, Fastest, Most Bulletproof Build*
- **Strengths:** Zero mic/audio/video/browser-binary risk; `<12s` live end-to-end runtime on Cloud Run; universally relatable pain in Singapore (HDB/condo Tenancy Agreements & renovation quotes); textbook **Managed Agents Python sandbox verification** (9% GST math, duplicate charges, pro-rata penalties) + **100% verbatim substring verification** + **Clean vs. Predatory TA** adversarial toggle.
- **Hidden Traps:**
  1. **PDF-Wrapper Stigma (Blacklist Adjacent):** If the UI looks like "upload PDF → markdown summary / chat sidebar", Gavel judges will dismiss it in 3 seconds as a generic PDF wrapper.
  2. **Mandatory Guardrail:** Ship **ZERO chat UI**. Make the centerpiece an interactive **Live Sandbox Verification Ledger** (showing the actual Python math catching a `S$1,420` overcharge + exact source-document quote verification) leading into a **checkbox-driven Redlined Counter-Offer** behind a Human Approval Gate.

### 5. ScamShield Live (CallVerify SG) — *Weakest Differentiation & Distribution*
- **Strengths:** Clean A/B adversarial eval (Spoofed MAS call vs. Legitimate Bank call) + `.gov.sg` Search Grounding.
- **Hidden Traps:**
  1. **Singapore Hackathon Cliché:** Local judges have judged dozens of AI scam-call detectors since 2024.
  2. **Everyday Distribution Gap:** Real phone calls don't route into a Cloud Run browser tab—hard to defend under *"build something you will use every day"*.

---

## 3. Two Sharper Wildcard Proposals (Zero Slide Overlap, Higher Ceiling)

### Wildcard B: **`ShipGate`** — *The 1→100 Vibe-Code Verifier & Auto-Hardener*
- **Target User:** Indie builders, vibe coders, and developers (literally all 335 people in the room) trying to turn a 15-minute AI prototype into a safe, deployable Cloud Run app.
- **10-Second Hook:** *"ShipGate drops any vibe-coded GitHub repo into an isolated Managed Agent sandbox, attacks it with live adversarial tests, catches leaked secrets & broken routes, and ships a sandbox-verified fix."*
- **End-to-End Flow:**
  1. Paste a public GitHub URL or click **1-Click Sample Vibe-Coded App** *(intentionally containing a leaked API key pattern, unhandled edge-case 500 crash, missing `/healthz`, hardcoded `localhost`, and a prompt/input bug)*.
  2. **Gemini 4 Hydrogen** streams instant repo triage; **Gemini 4 Neon (`thinking: high`)** designs targeted **adversarial & business-logic exploit tests** static linters cannot see.
  3. **Managed Agents (`antigravity-preview-09-2026`, `environment="remote"`)** spins up the repo inside an isolated cloud Linux sandbox, executes the test suite (**Red: 1/5 passing**), writes minimal surgical patches + Cloud Run hardening (`PORT=8080`, `0.0.0.0`, `/healthz`, `.env.example`), and **re-runs the exact suite (Green: 5/5 passing)** in `<15s`.
  4. **Human Approval Gate:** Side-by-side verified diff + Arize-style **Verification Trace** before downloading patch / copying PR.
- **Why It Crushes Finals Judges:**
  - Directly embodies the **Opening Keynote thesis** (*"Go beyond vibe coding: 0→1→100"*).
  - **Philipp Schmid:** Native Managed Agents Interactions API + remote Linux sandbox + credential security boundary detection.
  - **Divya Gehlot:** Literally checks and fixes **Cloud Run deployment readiness**!
  - **Fahim Surani (Arize AI) & swyx:** Real Red→Green executable eval trace + planner–executor model routing (`neon` + `hydrogen`).
  - **Zero Slide Overlap & Zero Playwright Bloat:** Fast pure Node/Python sandbox tests (`<15s`), 100% Incognito-proof!

### Wildcard A: **`HandoverProof SG`** — *BTO / Rental Walkthrough Video → Verified Defect Claim Pack*
- **Target User:** Singapore HDB BTO / condo key-collectors and tenants moving out who risk losing `S$1,500–$3,000` in security deposits without timestamped defect documentation.
- **10-Second Hook:** *"HandoverProof turns a 20-second Singlish walkthrough video into a verified HDB/landlord defect claim pack—automatically rejecting blurry frames to extract crisp photo evidence."*
- **End-to-End Flow:**
  1. Upload a short phone walkthrough video or click **1-Click Sample SG Apartment Walkthrough** (narration + visual defects + acoustic hollow-tile tap).
  2. **Gemini 4 Neon** natively parses video frames + spoken Singlish narration + acoustic cues to list every defect with `[MM:SS.s]` timestamps, location, and severity.
  3. **Managed Agents (`environment="remote"`)** runs Python frame extraction + **deterministic Laplacian sharpness verification** (if the frame at Gemini's exact timestamp is motion-blurred, it automatically scans `±0.5s` and proves a sharper frame: e.g. `Blur Score 38 [rejected] → 312 [verified ✓]`), annotates callouts, estimates standard SG repair costs, and compiles a print-ready PDF/CSV claim pack.
  4. **Human Approval Gate:** Tap any defect card to replay the exact 3s video+audio slice alongside its verified sharp frame, check/uncheck items, then approve export/email draft.
- **Why It Crushes:** Zero overlap with all 4 organizer showcase slides, unmistakably Singaporean, visceral 10-second visual Wow, and a killer deterministic **"How We Checked It"** check (blur-score frame verification).

---

## 4. Feature & Judge-Fit Matrix

| Requirement / Judge Lens | ShipGate | HandoverProof SG | DialekCare | ContractGuard SG | FixProof |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Zero Blacklist / Wrapper Risk | ✓ | ✓ | ✓ | — | ✓ |
| Zero Organizer-Slide Overlap | ✓ | ✓ | — | ✓ | — |
| Bulletproof 3.5-Hr Build (`<20s` Live) | ✓ | ✓ | ✓ | ✓ | — |
| Zero Mic / WebSocket Flake Risk | ✓ | ✓ | ✓ | ✓ | ✓ |
| Philipp Schmid (Managed Agents + Security) | ✓ | ✓ | — | ✓ | ✓ |
| Fahim Surani / swyx (Verifiable Eval Trace) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Divya Gehlot (Cloud Run Fit) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Instant Local Singapore Resonance | — | ✓ | ✓ | ✓ | — |

*(Note: `ContractGuard SG` gets `—` on wrapper risk only as a reminder to enforce **zero chat UI** so it never reads as a PDF chatbot; `DialekCare` and `FixProof` get `—` on slide overlap due to thematic similarity to *The Heirloom* and *Debug UI*.)*

---

## 5. Final Ranked Top 3 Verdict (Pick One Before 10:35 AM!)

### 🏆 #1 Best for **Technical Developers Track** (`DevSpace`): **`ShipGate`** *(Wildcard B)*
- **Why:** Highest total rubric score (**38.0/40**), directly nails the Opening Keynote (*0→1→100 beyond vibe coding*), checks every single Finals judge's exact specialty (Philipp Schmid's Managed Agents + secret boundaries, Divya's Cloud Run readiness, Fahim's Red→Green eval trace, swyx's non-wrapper engineering), avoids `FixProof`'s slide overlap and Playwright slowness, and runs reliably in `<15s` in Incognito.
- **Check Exactly These 2 Special Awards on Gavel:**
  1. **`Best Use of Managed Agents` (`$500`)**
  2. **`Best Use of Gemini 4` (`$500`)**
- *(Fallback if you strongly prefer an existing candidate from Doc 08: **`FixProof`**, strictly scoped to fast unit/API-testable repos without Playwright inside the sandbox.)*

### 🏆 #2 Best for **Prompt Builders Track** (`Everest`): **`DialekCare (KopiBridge)`**
- **Why:** Strongest 10-second human & emotional story (**36.5/40**), super clean 3.5-hour execution with zero sandbox/WebSocket risk, and the **cross-modal audio-vs-pill-label contradiction check + clickable `[MM:SS]` voice replay** gives it unmistakable Technical Merit beyond *The Heirloom*.
- **Check Exactly These 2 Special Awards on Gavel:**
  1. **`Best Use of Gemini Audio` (`$500`)**
  2. **`Best Use of Gemini 4` (`$500`)**
- *(Wildcard upgrade if you don't have a crisp dialect speaker on-site to record the sample clip: **`HandoverProof SG`** — `Managed Agents` + `Gemini 4`, or `Gemini Audio` + `Gemini 4`.)*

### 🏆 #3 Safest Highest-Ceiling Bet *(Works in Either Track)*: **`ContractGuard SG`** *(Zero-Chat Live Sandbox Auditor)*
- **Why:** **9.5/10 execution certainty** (**36.0/40**) — zero mic, zero video bandwidth, zero browser binaries, `<12s` deterministic Python verification in Managed Agents catching a real `S$1,420` GST/fee trap + 100% verbatim quote check + Clean-vs-Predatory adversarial toggle + Human Approval Gate before redlined counter-offer. Guaranteed to deploy cleanly to `asia-southeast1` early (by 12:30 PM) so you spend the afternoon on GreatFrontEnd-level polish.
- **Check Exactly These 2 Special Awards on Gavel:**
  1. **`Best Use of Managed Agents` (`$500`)**
  2. **`Best Use of Gemini 4` (`$500`)**

---

## 6. Non-Negotiable Architecture Rules (Regardless of Which Pick Wins)

1. **Visible Live Pipeline Strip:** Show every stage live (`Gemini 4 Hydrogen Triage → Gemini 4 Neon Analysis → Managed Agent Sandbox Check → Human Approval Gate`).
2. **Expandable "How We Checked It" Trace:** Built-in verification log (deterministic Python/test stdout, exact quote/timestamp match %, plus 1 built-in **adversarial/clean sample** proving zero false alarms).
3. **1-Click Sample Demo Above the Fold:** Incognito judge lands → clicks 1 button → sees Wow result in `<15s` with zero login and zero API key prompt.
4. **Cloud Run Hygiene (`asia-southeast1`):** `--allow-unauthenticated`, `--min-instances=1` (3:30–6:00 PM), `/healthz` returning `200 OK`, server-side `GEMINI_API_KEY`, visible GitHub link in header/footer, root `MIT` `LICENSE`.
