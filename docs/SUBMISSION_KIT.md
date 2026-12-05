# CartLah — Gavel Submission, Demo Video & Finals Pitch Kit

> **Accuracy note:** This kit describes an earlier prototype pitch. Current app behavior labels preset listings as sample data and checkout as a test simulation. Do not describe its test receipt as a merchant order or a captured payment. Recheck all submission copy and links before use.

> **Event:** JustBuildLah with Gemini 4 (Saturday, 5 Dec 2026)  
> **Sprint Ends:** 3:30 PM SGT · **Target Submit:** **3:45 PM SGT** · **Hard Gavel Lock:** **4:00 PM SGT sharp**  
> **Open Mic (DevSpace):** 4:00 PM SGT (First 8 presenters win 3-month Google AI Pro)  
> **Live Finals (Everest):** 5:00 PM SGT (3 minutes strict, zero Q&A)

---

## 1. Gavel Submission Form — Exact Ready-to-Paste Copy

> **WARNING — ONE-SHOT PERMANENT LOCK:** Once you click **`Submit project`**, Gavel locks permanently and **cannot be edited**. Complete Section 4 (Incognito Audit) before submitting!

### Portal Links (Verify Your Registered Track!)
- **Technical Developers:** `https://gavel-65labs.vercel.app/submit/q1pt8ilcys0qcsrsvc154re8kaz4wqqm`
- **Prompt Builders:** `https://gavel-65labs.vercel.app/submit/x6k9hciyrcuazqv8zi3v05zkubrw1lgx`

### Exact Form Fields

| Gavel Field | Value to Paste | Notes |
| :--- | :--- | :--- |
| **Team name** *(≤120 chars)* | `CartLah — Zero-PII AI Shopping Agent (SG)` | Memorable name + clear SG outcome (41 chars) |
| **Team captain** *(≤120 chars)* | `<Your registered full name>` | Must match registration |
| **Contact email** *(≤254 chars)* | `<Your registered email>` | Must match registration |
| **Project link** *(URL)* | `https://cartlah-747498597082.asia-southeast1.run.app` | Primary Gavel button opens live app immediately |
| **Demo video link** *(URL)* | `<YouTube Unlisted / Loom / Public Drive URL>` | Must play in Incognito with audio; **≤ 2:55** |
| **Team members** *(optional)* | `<Partner name or leave blank if solo>` | Solo or pair only |
| **Sponsor prize eligibility** *(MAX 2!)* | **`[x] Best use of Managed Agents`**<br>**`[x] Best use of Gemini 4`** | **Check ONLY these 2 boxes** — both are deeply integrated and visibly proven on screen |

### Ready-to-Paste `Project description` *(~4,100 chars — safely under 5,000-char Gavel limit)*

```markdown
🚀 LIVE CLOUD RUN APP: https://cartlah-747498597082.asia-southeast1.run.app
💻 PUBLIC GITHUB REPO: https://github.com/Meaookung144/gcp-justbuildlah

### Who It's For & What They Get
CartLah helps Singapore shoppers stop overpaying for hidden shipping surcharges, shrinkflation, and fine-print allergens across Shopee SG, Lazada SG, FairPrice, and Amazon SG—auditing true landed SGD cost in a deterministic sandbox and locking checkout with a cryptographic AP2 mandate in <20s, with zero personal delivery PII leaving the browser.

### How to Test in 15 Seconds (Zero Login, Incognito-Ready)
1. Open the live Cloud Run URL above (`asia-southeast1`, zero login or API key needed).
2. Click **"Pantry Restock · Oat Milk 6-Pack"** (*Flagship Trap Demo*).
3. Watch the 5-stage pipeline stream Python verification catching Shopee's +S$8.49 shipping & 50% shrinkflation and disqualifying Lazada's hidden cow's milk powder—crowning **Amazon SG (S$25.90 landed, S$4.32/L)** despite its highest S$27.90 sticker.
4. Click **"Approve & Checkout (S$25.90)"** → **"Simulate +S$5.00 Merchant Tamper"** (triggers **HTTP 409 PAYMENT BLOCKED**) → **"Sign AP2 Mandate & Auto-Fill via WebMCP"** → complete via **Google Pay TEST (SGD)** / **Incognito Test Wallet** for a signed AP2 receipt + `/.well-known/ucp` manifest.

### 1. Use of Gemini and Google Services
- **Quota-Safe Gemini 4 Routing:** `gemini-4-hydrogen` parses shopping intent (4.5s cap), while `gemini-4-neon` + **Google Search Grounding** discovers cross-platform SG offers without brittle scraping (honest `Live Grounded` vs `Verified Snapshot` badges).
- **Gemini Managed Agents (`v1beta` Interactions API):** Calls `client.interactions.create` (`antigravity-preview-09-2026`, `environment="remote"`) to run a deterministic Python 3 landed-cost, shrinkflation, and allergen-alias audit script in an isolated Google Linux sandbox, displaying `interactionId`, `environmentId`, stdout, and script source in the UI (with real local `python3` fallback).
- **Google Cloud Run (`asia-southeast1`) + Google Pay TEST (`SGD`/`SG`):** Single-container Node 22 + Python 3 service (`--allow-unauthenticated`, `--min-instances 1`, `/healthz`, server-side secrets) plus Google Pay API v2 `TEST` checkout with 1-click Incognito Test Wallet fallback.

### 2. Technical Merit ("How We Checked It")
- **3-Tier Privacy Boundary (0 PII to LLM):** Tier-1 constraints (allergies, budget, delivery speed) go to Gemini—inspectable live in **Private Vault → Live Sanitized Cloud Payload Preview**. Tier-2 SG PII (name, `+65` mobile, HDB block/unit, postal code, email) stays in browser `localStorage`, enforced server-side by `sanitizeForCloud()` (key + inline SG regex redaction).
- **Closed-Loop Verification:** `POST /api/shop/verify` streams SSE events (`phase`, `code`, `stdout`, `trap`, `result`) into **"How We Checked It · Live Verification Trace"** with 4 Python audit checks across 3 SG scenarios (`Pantry Restock`, `Baby Sensitive Care`, `Plant Protein Restock`) plus custom queries.
- **Cryptographic AP2 Mandate:** `POST /api/ap2/mandate` signs an **HMAC-SHA256** mandate (`SHA-256 itemsHash`, locked SGD total, single-use nonce, 5-min TTL). `POST /api/ap2/complete` blocks price drift (`+S$5.00` → **HTTP 409 `AP2_PRICE_TAMPER_DETECTED`**), expiry (`410`), and replay (`409 AP2_NONCE_REPLAY_DETECTED`).

### 3. Execution
- Complete single-screen deployed flow: Private Vault → 1-Click SG Scenario / Custom Query → 4-Platform Comparison Matrix with Trap Caught badges → Streaming SSE Verification Trace → Human Approval AP2 Modal → Local 6-Field WebMCP Auto-Fill (`cartlah_fill_sg_checkout_form` + `cartlah_verify_checkout_total`) → Google Pay TEST (SGD) → Signed AP2 Receipt + `/.well-known/ucp`.

### 4. Wow Factor
- Watch **0:45–1:45** in our demo video: CartLah's live Python sandbox proves the *highest* sticker (Amazon SG S$27.90) is the cheapest safe landed deal (S$25.90), then **"Simulate +S$5.00 Merchant Tamper"** slams the cryptographic brakes with **HTTP 409 PAYMENT BLOCKED** before WebMCP auto-fills 6 SG delivery fields locally with 0 PII sent to cloud.
```

---

## 2. Tight 2:50 Demo Video Beat Sheet (Target 2:45–2:52 · Hard Cap 3:00)

> **Recording Setup:** 1080p full-screen Chrome Incognito window at **110%–125% zoom**, live `https://<service>.asia-southeast1.run.app` URL clearly visible in the address bar. **ZERO title slides. ZERO "Hi everyone today we built..."**

### Exact 0:00–0:10 Hook (On Live Cloud Run Screen)
- **Visual at `0:00`:** Browser already open on live `cartlah-*.asia-southeast1.run.app` showing the 5-stage Pipeline Strip (`0 PII sent to cloud`, `Gemini 4 · asia-southeast1`) and the 3 Singapore Scenario cards. Cursor immediately clicks **`Pantry Restock · Oat Milk 6-Pack`** (*Flagship Trap Demo*).
- **Spoken Script (~27 words · ~9.5 sec):**
  > *"CartLah stops Singapore shoppers from getting burned by hidden shipping, shrinkflation, and fine-print allergens—proving the real landed winner in a live sandbox before locking checkout. Watch."*

### Beat-by-Beat Script (`0:00 – 2:50`)

| Time | Beat | Exact On-Screen Action (CartLah UI) | Spoken Script / Key Point | Judging Criterion |
| :--- | :--- | :--- | :--- | :--- |
| **0:00–0:10** | **10s Hook** | Live `asia-southeast1.run.app` visible. Click **`Pantry Restock · Oat Milk 6-Pack`** (`Flagship Trap Demo`). | Deliver verbatim hook above. Immediately watch Stage 2 (`Gemini 4 Search`) & Stage 3 (`Sandbox Verifier`) light up on the Pipeline Strip. | **Wow Factor** + **Execution** |
| **0:10–0:45** | **4-Platform Matrix & Trap Catching** | Show **`4-Platform Singapore Comparison Matrix`** loading & sorting automatically. Point cursor at:<br>• **Shopee SG** (`S$18.50` sticker → `Trap Caught: Hidden +S$8.49 Shipping` & `50% Shrinkflation (3 × 1L)`, `S$9.00/L`)<br>• **Lazada SG** (`DISQUALIFIED · TRAP`, `Allergen: Skimmed Cow's Milk Powder (3.5%)`, `Blocked by Vault Guard`)<br>• **Amazon SG** (`S$27.90` headline − `S$2.00` voucher, Free Prime → **`VERIFIED WINNER · S$25.90 landed · S$4.32/L`**). | *"Gemini 4 Hydrogen parses intent and Gemini 4 Neon runs bot-proof Google Search Grounding across Shopee, Lazada, FairPrice, and Amazon SG. Look at what happens: Shopee's S$18.50 cheapest sticker hides +S$8.49 shipping and half the cartons. Lazada sneaks cow's milk powder into oat milk—blocked instantly. Amazon SG had the highest headline price, yet wins at S$25.90 landed."* | **1. Use of Gemini & Google Services** + **4. Wow Factor** |
| **0:45–1:25** | **"How We Checked It" + 0-PII Vault** | Scroll slightly to **`How We Checked It · Live Verification Trace`**:<br>1. Show **`Live Math Output`** (`[CALC]`, `[TRAP]`, `[WINNER]`), click **`Verifier Python Script`** tab, then **`Checks, Traps & Sources`** (`4/4 Passed`).<br>2. Click **`Private Vault`** (top right) → briefly show **Tier 1 (Cloud-Safe)** vs **Tier 2 (Device-Only SG PII)** + **`Live Sanitized Cloud Payload Preview`** (`0 PII SENT`) → click **`Save & Close Vault`**. | *"LLMs shouldn't be trusted with grocery math, so a Gemini Managed Agent executes deterministic Python inside an isolated Linux sandbox—showing every formula, unit-cost calculation, and allergen check right here. And in our Private Vault, your +65 phone, HDB block, and postal code stay strictly in localStorage—zero PII ever enters Gemini or the sandbox."* | **2. Technical Merit** + **1. Managed Agents** |
| **1:25–2:00** | **AP2 Mandate & Live HTTP 409 Tamper Wow** | Click **`Approve & Checkout (S$25.90)`** → **`AP2 Cryptographic Cart Mandate`** modal opens (highlight `HMAC-SHA256`, `SHA-256 Items Hash`, `Expires in 04:5x`).<br>Click red **`Simulate +S$5.00 Merchant Tamper`** button → dramatic red card pops: **`HTTP 409 PAYMENT BLOCKED — Cryptographic Price Drift Detected (+S$5.00)`**. | *"Before any payment runs, you sign a 5-minute HMAC-SHA256 AP2 Cart Mandate locking Amazon SG at S$25.90. Watch what happens if a rogue checkout tries to sneak +S$5.00 on top: our backend rejects it with HTTP 409 PAYMENT BLOCKED—while keeping your single-use nonce intact for the legitimate total."* | **2. Technical Merit** + **4. Wow Factor** |
| **2:00–2:35** | **WebMCP Auto-Fill + Google Pay TEST + Signed Test Receipt** | Click **`Sign AP2 Mandate & Auto-Fill via WebMCP`** → Stage 5 Split-Screen opens.<br>Watch all **6 SG delivery fields** flash green and auto-fill locally while **`Live WebMCP Tool Call Audit Log`** logs `cartlah_fill_sg_checkout_form` + `cartlah_verify_checkout_total`.<br>Click **`Pay S$25.90 with Incognito Test Wallet (GPay TEST · SGD)`** (or live GPay button) → **`Simulation complete · S$25.90`** signed test checkout record appears (`Test checkout · no charge or retailer order`); click **`Preview UCP Manifest`** (`/.well-known/ucp`). | *"After your approval, WebMCP fills only 6 whitelisted Singapore delivery fields directly inside the browser DOM—zero cloud round-trip. Google Pay TEST completes the test checkout and mints an HMAC-signed AP2 record alongside our live UCP manifest."* | **3. Execution** + **Security Boundary** |
| **2:35–2:50** | **Generalization & Everyday Payoff** | Click **`Reset / Try Another SG Scenario`** → briefly hover **`Baby Sensitive Care`** (FairPrice wins, catches parfum/MIT) & **`Plant Protein Restock`** (Lazada wins, catches 9% overseas GST & hidden whey), showing Cloud Run `asia-southeast1` + GitHub link in footer. | *"It works across pantry restocks, baby care, protein tubs, or any custom query. Stop getting tricked by fake discounts—try CartLah live on Google Cloud Run right now."* | **3. Execution** + **4. Wow Factor** |

---

## 3. Live Stage Script — 5:00 PM Everest Finals & 4:00 PM DevSpace Open Mic

> **Constraints:** Strictly **≤ 2:45** (leaves 15s safety buffer before 3:00 hard bell; **no Q&A** in Finals).  
> **Stage Setup:** Two Chrome tabs open at 125% zoom:
> - **Tab 1:** Live `https://<service>.asia-southeast1.run.app` (already loaded, warm `--min-instances 1`).
> - **Tab 2:** Recorded 2:50 demo video queued at `0:00` as zero-panic backup if venue Wi-Fi drops.

### Judge-by-Judge Signals Baked Into the Spoken Script
- **Philipp Schmid (DeepMind — Managed Agents & Security):** Explicitly call out *"Interactions API `v1beta` remote Linux sandbox + zero-PII boundary + HMAC-SHA256 AP2 human approval gate + least-privilege WebMCP"*.
- **Fahim Surani (Arize AI — Evals & Verification):** Point straight to *"How We Checked It — deterministic Python audit checks + live HTTP 409 tamper proof"*.
- **Divya Gehlot (GDE Cloud — Cloud Run):** Call out *"Single-container Node 22 + Python 3 on Cloud Run `asia-southeast1`, warm `--min-instances 1`, `/healthz`, zero client-side secrets"*.
- **Yangshun Tay / Gabby Ong / Thor Schaeff / swyx:** Crisp 10s hook on a real Singapore daily pain point, snappy 5-stage live UI, zero wrapper fluff.

### Verbatim 2:45 Live Stage Narration

- **[0:00–0:12 · Hook + Click]** *(Click `Pantry Restock · Oat Milk 6-Pack` immediately)*  
  > "Every week in Singapore, shoppers click the cheapest sticker on Shopee or Lazada and get hit with +S$8.49 shipping, half-size shrinkflation packs, or hidden allergens. CartLah is a zero-PII AI shopping agent built on Gemini 4, Managed Agents, and Cloud Run that catches every trap *before* you pay."

- **[0:12–0:55 · Matrix + Gemini 4 + Managed Agents Sandbox]** *(Point to 4-Platform Matrix, then Live Verification Trace)*  
  > "Watch our 5-stage pipeline live on Cloud Run Singapore. `gemini-4-hydrogen` parses intent, and `gemini-4-neon` uses Google Search Grounding—bot-proof, zero scraping, honestly badged.  
  > Now look at the verdict: Shopee's S$18.50 cheapest headline hides S$8.49 shipping AND 50% shrinkflation—S$9 a litre. Lazada's S$21.90 oat milk sneaks in 3.5% cow's milk powder—disqualified automatically by our lactose guard. Amazon SG had the *highest* sticker at S$27.90, yet with its S$2 voucher and free Prime, it wins at S$25.90 landed.  
  > And we don't trust LLM math: a Gemini Managed Agent runs deterministic Python inside a remote Linux sandbox—you can inspect the exact script, stdout, and 4/4 audit checks right here."

- **[0:55–1:30 · Privacy Boundary + AP2 HTTP 409 Tamper Proof]** *(Flash `Private Vault` 5 sec, then click `Approve & Checkout (S$25.90)` → click `Simulate +S$5.00 Merchant Tamper`)*  
  > "Notice our security boundary: in the Private Vault, your +65 phone, HDB block, and postal code stay strictly in browser localStorage—zero PII ever leaves your device to Gemini or the sandbox.  
  > Before paying, CartLah mints a 5-minute HMAC-SHA256 AP2 Cart Mandate locking Amazon SG at S$25.90. Watch what happens when I click **Simulate +S$5.00 Merchant Tamper**: our server immediately blocks payment with **HTTP 409 Payment Blocked**—cryptographic price-drift protection in action."

- **[1:30–2:25 · Local WebMCP Auto-Fill + Google Pay TEST + Signed Receipt]** *(Click `Sign AP2 Mandate & Auto-Fill via WebMCP` → watch 6 fields fill → click Incognito GPay TEST wallet → show Signed Receipt + `/.well-known/ucp`)*  
  > "Once you sign the AP2 mandate, our least-privilege WebMCP tool auto-fills just 6 Singapore delivery fields locally inside the browser DOM—zero cloud round-trip—and verifies checkout total parity in the audit log on the left.  
  > One click on Google Pay TEST in SGD completes the order and mints a signed AP2 receipt alongside our live `/.well-known/ucp` manifest."

- **[2:25–2:45 · Close]** *(Click `Reset / Try Another SG Scenario` showing all 3 SG scenarios)*  
  > "From lactose-free oat milk to fragrance-free baby detergent to 9% GST overseas protein tubs, CartLah verifies true landed cost deterministically, keeps your PII on your device, and blocks checkout tampering cryptographically. It's live right now on Cloud Run `asia-southeast1` with zero login—thank you!"

### 4:00 PM Open Mic Checklist (First 8 Slots = 3-Month Google AI Pro)
1. **By 3:15 PM:** Ask a DevSpace organizer to reserve one of the first 8 Open Mic slots for **CartLah**.
2. **By 3:45 PM:** Lock Gavel submission first (never risk the 4:00 PM hard cutoff!).
3. **3:50 PM:** Walk to DevSpace with laptop awake, Tab 1 on live Cloud Run URL, Tab 2 on backup video. Run the exact 2:45 script above as your Finals dress rehearsal!

---

## 4. 3:35 PM SGT Incognito Pre-Submit Audit Checklist

Run this entire checklist **before** clicking `"Submit project"` on Gavel:

### A. Automated Live Cloud Run & Secret Checks (Terminal)
```bash
# 1. Automated 10-check E2E verification against live public Cloud Run URL
BASE_URL="https://cartlah-747498597082.asia-southeast1.run.app" npm run verify:e2e

# 2. Mandatory full git history secret scan (MUST return zero matches!)
git log -p | grep -E "AIza[0-9A-Za-z_-]{20,}|GEMINI_API_KEY\s*=\s*[^[:space:]#]+" || echo "CLEAN: zero secrets in git history"

# 3. Verify production client bundle contains zero leaked keys
grep -rnE "AIza[0-9A-Za-z_-]{20,}|GEMINI_API_KEY" dist/client/ || echo "CLEAN: zero secrets in client bundle"
```

### B. Fresh Incognito Browser Audit (Zero Cookies, Zero Login)
- [ ] **Live Cloud Run URL** (`https://<service>.asia-southeast1.run.app`) loads in **< 2s** (`--allow-unauthenticated`, `--min-instances 1`, `asia-southeast1`).
- [ ] **Zero login wall** and **zero API-key prompt**; zero red errors in DevTools Console.
- [ ] **`Private Vault`** drawer opens and shows **`Live Sanitized Cloud Payload Preview`** (`0 PII SENT`).
- [ ] **`Pantry Restock · Oat Milk 6-Pack`** completes end-to-end in `<15s`: catches Shopee shipping+shrinkflation & Lazada cow's milk powder, crowns **Amazon SG `S$25.90`**.
- [ ] **`How We Checked It · Live Verification Trace`** shows live math stdout, Python script, and `4/4 Passed` audit checks.
- [ ] **`AP2 Cryptographic Cart Mandate`** modal shows live `05:00` countdown + **`Simulate +S$5.00 Merchant Tamper`** triggers red **`HTTP 409 PAYMENT BLOCKED`** card.
- [ ] **`Sign AP2 Mandate & Auto-Fill via WebMCP`** populates all 6 SG delivery fields locally + **`Pay S$25.90 with Incognito Test Wallet (GPay TEST · SGD)`** reaches **`Simulation complete · S$25.90`** signed test checkout record + working `/.well-known/ucp` link.
- [ ] **Navbar & Footer GitHub links** open public `https://github.com/Meaookung144/gcp-justbuildlah` cleanly in Incognito.

### C. Public GitHub Repository Audit (Incognito)
- [ ] Repository is **Public** (no 404 in Incognito).
- [ ] Root **`LICENSE`** (`MIT`) exists and GitHub displays `MIT license`.
- [ ] Root **`README.md`** has the **real live Cloud Run URL** on Line 3 (placeholder replaced!) and mirrors all 4 judging criteria.
- [ ] `.env` is NOT committed; `.env.example` has zero real secrets.

### D. Demo Video & Final Gavel Lock (Target: 3:45 PM SGT)
- [ ] Demo video opens and plays immediately in Incognito (no "Request Access" gate), audible voiceover, **≤ 2:55**, starts directly on live Cloud Run app at `0:00`.
- [ ] Correct Gavel track URL verified (`Technical Developers` vs `Prompt Builders`).
- [ ] Lines 1–2 of `Project description` contain BOTH live Cloud Run URL and public GitHub Repo URL.
- [ ] **Exactly 2** special award checkboxes selected: **`Best use of Managed Agents`** + **`Best use of Gemini 4`**.
- [ ] Submit **by 3:45 PM SGT** (15-min buffer before 4:00 PM hard auto-lock!).
