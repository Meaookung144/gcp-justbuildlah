# 08 · Winning Project Proposals & Competition Strategy

> **Sprint Reality Check:** Build sprints run **10:45 AM – 3:30 PM SGT** (~3h 45m net coding after lunch). Submissions lock permanently at **4:00 PM SGT**.  
> **Goal:** Ship **ONE unforgettable, rock-solid end-to-end workflow** on live Cloud Run that dominates Gavel pairwise judging, avoids every blacklisted cliché, and qualifies for **2 of the 3 Special Awards ($500 each)** plus the **Track 1st Place ($1,500)**!

---

## Quick Comparison Matrix (Top 5 Podium-Caliber Ideas)

| # | Concept | Target Special Awards (Max 2) | Core Everyday Problem | "How We Checked It" (Technical Merit) | 10-Second Wow Moment | 4-Hr Build Feasibility |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **BugReplay / FixProof** | **Managed Agents** + **Gemini 4** | Turn a 15s bug screen recording + voice rant into a verified code fix | Managed Agent reproduces bug in remote Linux sandbox, runs tests, and generates before/after visual proof | Drop screen recording → exact broken frame pinpointed → live sandbox reproduces, fixes & proves test pass | **High** (Huge hit with DevSpace & Finals judges!) |
| **2** | **KopiBridge / DialekCare** | **Gemini Audio** + **Gemini 4** | Elderly dialect/Singlish clinic & medication instructions lost in translation | Cross-modal contradiction check between spoken audio & photographed prescription label + exact `[MM:SS]` audio clips | Contradiction alert pops up + tap any instruction card to hear exact 3s clip of doctor/parent's voice | **Very High** (Deep emotional + local SG resonance) |
| **3** | **HawkerVoice Ops** | **Gemini Audio** + **Managed Agents** | Hawkers & home F&B sellers take messy Singlish voice orders with oily hands | Strict order schema + deterministic Python sandbox price/inventory reconciliation + clickable audio proof per modifier | Speak rapid Singlish order live → kitchen tickets appear instantly; tap `"no hum"` to replay exact customer phrase | **High** (Super fun live demo + real SG daily utility) |
| **4** | **ContractGuard SG** | **Managed Agents** + **Gemini 4** | Hidden predatory clauses & GST math traps in SG tenancy agreements / reno quotes | Python sandbox deterministically recalculates every fee/GST/deposit formula + exact substring quote verification | Sandbox catches hidden `$1,420` overcharge & risky diplomatic clause → 1-click redlined counter-offer with approval gate | **Very High** (Universally relatable in Singapore!) |
| **5** | **ScamShield Live** | **Gemini Audio** + **Gemini 4** | Real-time phone impersonation scams (MAS/SPF/SingPost/bank) targeting SG residents | Search-grounded official hotline verification + adversarial test suite (real bank call vs spoofed scam call) | Play 20s "MAS officer" call → live risk meter flags coercion tactics at exact timestamps + official proof | **High** (Instant Singapore cultural hook) |

---

## Detailed Breakdown of Each Proposal

### Option 1: **FixProof (BugReplay)** — *Best for Technical Developers Track + Finals Judge Fit*
- **Target User:** Web developers, indie builders, and PMs tired of vague bug reports.
- **10-Second Hook:** *"FixProof turns any 15-second screen recording of a broken website into a sandbox-verified pull request—with before-and-after proof."*
- **End-to-End Flow:**
  1. Upload a short screen recording (with optional voiceover) + target GitHub repo (or click **1-Click Sample Broken Checkout App**).
  2. **Gemini 4 Neon** analyzes video frames + audio natively to pinpoint the exact failure timestamp (`00:07.4`) and diagnose the root cause.
  3. **Managed Agents (`antigravity-preview-09-2026`, `environment="remote"`)** clones the repo in a cloud Linux sandbox, writes a failing reproduction test, applies the fix, re-runs tests to verify green, and captures a Before/After visual comparison.
  4. **Human Approval Gate:** Developer inspects the verified diff + test output before copying/opening a PR.
- **Why Finals Judges Love It:** Directly showcases **Managed Agents** (Philipp Schmid), **closed-loop eval/verification** (Fahim Surani / Arize AI & swyx), **Gemini 4 native video+audio**, and **real daily developer utility** (Thor Schaeff, Gabby Ong, Yangshun Tay).
- **Risk & Mitigation:** Sandbox execution can take 20–45s—stream live sandbox step logs to the UI and keep a pre-tested sample repo so the live demo never flakes.

---

### Option 2: **DialekCare (KopiBridge)** — *Best for Emotional Wow Factor + Gemini Audio*
- **Target User:** Singapore families & caregivers helping elderly parents manage clinic visits, discharge instructions, and medications across dialects/Singlish/Mandarin/Malay.
- **10-Second Hook:** *"DialekCare turns a messy dialect/Singlish doctor recording and prescription photo into a verified care card—tap any line to hear the exact voice clip."*
- **End-to-End Flow:**
  1. Record live or click **1-Click Sample Polyclinic Visit (Hokkien/Singlish audio + prescription photo)**.
  2. **Gemini 4 Audio** extracts every medication, dosage, timing, and warning with **exact `[MM:SS]` timestamps** and detects speaker hesitation/confusion cues.
  3. **Gemini 4 Neon** cross-checks the spoken audio against the photographed pill label and flags any **dosage/timing contradiction** in red.
  4. Generates a large-print bilingual care schedule where tapping any instruction replays the exact original audio segment + offers **Gemini 4 Live** voice Q&A for the caregiver.
- **Why Judges Love It:** Echoes the emotional power of *The Heirloom* while adding **real cross-modal medical safety verification** ("How We Checked It") and urgent Singapore daily relevance.
- **Risk & Mitigation:** Stay clearly framed as a **caregiver translation & discrepancy checker** (NOT a medical advisor/diagnosis app) to avoid any overlap with blacklisted health coaches.

---

### Option 3: **HawkerVoice Ops (StallFlow)** — *Best Live Stage Demo Energy + Audio + Managed Agents*
- **Target User:** Solo hawker stall owners and home-based F&B sellers juggling orders, modifiers, and daily settlement.
- **10-Second Hook:** *"HawkerVoice turns chaotic Singlish voice orders into verified kitchen tickets and end-of-day PayNow reconciliation—completely hands-free."*
- **End-to-End Flow:**
  1. Speak live via **Gemini 4 Live** OR play **1-Click Sample Rush-Hour Singlish Orders** (rapid-fire multi-item orders with modifiers like *"less oil, no hum, separate gravy, dabao"*).
  2. **Gemini 4 Audio** streams structured ticket cards with allergen tags and clickable `[MM:SS]` audio verification badges on every modifier.
  3. **Managed Agents (`environment="remote"`)** runs a Python reconciliation script on the day's orders to compute exact revenue, ingredient depletion, and margin alerts—then drafts supplier restock messages behind a **Human Approval Gate**.
- **Why Judges Love It:** Unmistakably Singaporean, hilarious & memorable on the 3-minute live stage, combines **Gemini Audio + Managed Agents**, and proves verification with deterministic pricing + clickable audio proof.

---

### Option 4: **ContractGuard SG** — *Fastest Rock-Solid Build + High Daily Practicality*
- **Target User:** Singapore renters (HDB/condo), freelancers, and SMEs reviewing Tenancy Agreements (TA) and renovation quotes before signing.
- **10-Second Hook:** *"ContractGuard audits any Singapore lease or renovation quote in 30 seconds—using a live code sandbox to catch hidden overcharges and draft your counter-offer."*
- **End-to-End Flow:**
  1. Upload a PDF/photo of a Tenancy Agreement or renovation quote (or click **1-Click Sample SG Condo TA / Reno Quote**).
  2. **Gemini 4 Neon** parses every clause, fee schedule, GST line item, and diplomatic/deposit clause with verbatim quotes and page anchors.
  3. **Managed Agents (`environment="remote"`)** runs Python financial verification (9% GST math, duplicate items, pro-rata penalty modeling, CEA standard benchmark checks) and flags exact dollar discrepancies.
  4. **Human Approval Gate:** Generates a ready-to-send polite counter-offer email/WhatsApp + downloadable redlined report only after user confirms which clauses to push back on.
- **Why Judges Love It:** Zero risk of live microphone failure, unmistakable **Managed Agents sandbox math verification** vs naive "chat with PDF", solves a painful real-world problem every adult in Singapore has faced.

---

### Option 5: **ScamShield Live (CallVerify SG)** — *Highest Community Impact + Live Audio*
- **Target User:** Singapore residents & elderly parents facing live impersonation scam calls (MAS, SPF, DBS, SingPost).
- **10-Second Hook:** *"CallVerify listens to suspicious calls in real time, flags live coercion tactics at exact timestamps, and verifies caller claims against official Singapore records."*
- **End-to-End Flow:**
  1. Stream mic audio via **Gemini 4 Live** or click **1-Click Sample Call (Spoofed MAS Scam vs Legitimate Bank Verification Call)**.
  2. **Gemini 4 Audio** scores real-time persuasion/urgency cues (isolation, secrecy, PayNow/OTP pressure, authority spoofing) anchored to `[MM:SS]` timestamps.
  3. **Gemini 4 Neon + Google Search Grounding** verifies claimed agency hotlines/rules against official `.gov.sg` sources.
  4. **Human Approval Gate:** Displays a calm 1-tap safe hang-up script and pre-filled ScamShield report for user review.
- **Why Judges Love It:** Built-in **A/B adversarial evaluation** (proving it flags the scam call AND stays calm on a real bank call!), grounded `.gov.sg` verification, high social impact.

---

## Strategic Recommendation by Track

- **If competing in `Technical Developers` (Developer Space):**
  - **#1 Pick:** **FixProof (BugReplay)** (`Managed Agents` + `Gemini 4`) — Maximum technical wow + exact match for Philipp Schmid, swyx, Fahim Surani, and Yangshun Tay.
  - **#2 Safe High-Ceiling Pick:** **ContractGuard SG** (`Managed Agents` + `Gemini 4`) — Fastest to make 100% bulletproof with zero mic/browser quirks, killer sandbox math verification.
  - **#3 Audio Showstopper:** **HawkerVoice Ops** (`Gemini Audio` + `Managed Agents`) — Unforgettable live stage energy in Singapore!
- **If competing in `Prompt Builders` (Everest):**
  - **#1 Pick:** **DialekCare (KopiBridge)** (`Gemini Audio` + `Gemini 4`) — Deeply human, instantly understandable in 10 seconds, clear cross-modal safety check.
  - **#2 Pick:** **ContractGuard SG** (`Managed Agents` + `Gemini 4`) — Immediately practical everyday Singapore tool.

---

## Today's Execution Timeline (From 10:00 AM SGT)

| Time (SGT) | Milestone | Target Outcome |
| :--- | :--- | :--- |
| **10:00 – 10:35** | Lock Track + Idea + Architecture | Fill `06-project-brief-template.md`, pick 1 idea + 2 special awards |
| **10:35 – 10:45** | **Claim `$50` Cloud Credits** | Claim at `goo.gle/justbuildlah-credits` (personal Gmail), verify `GEMINI_API_KEY` + GCP project |
| **10:45 – 12:00** | Morning Build Sprint | Scaffold repo, core Gemini 4 + Audio/Managed Agents backend working end-to-end |
| **12:00 – 1:00** | Lunch (Keep Momentum) | Early Cloud Run smoke deploy (`asia-southeast1`) so deployment is de-risked early! |
| **1:00 – 2:45** | Afternoon Build Sprint | Polish 1-click Sample Demo, Verification/"How We Checked It" trace UI, Human Approval Gate, Wow moment |
| **2:45 – 3:20** | Hardening & Demo Recording | Record crisp ≤2:55 demo video on live Cloud Run URL; add `MIT` `LICENSE` & clean `README.md` |
| **3:20 – 3:45** | Incognito Audit & Gavel Submit | Test all 3 URLs in Incognito; submit to Gavel **by 3:45 PM** (15m buffer before 4:00 PM lock!) |
| **4:00 PM** | Open Mic Bonus (DevSpace) | Flag a mentor early if you want a top-8 slot for 3-month Google AI Pro! |
