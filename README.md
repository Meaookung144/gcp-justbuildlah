# CartLah — Private AI Shopping Agent for Singapore

## Run locally on macOS

Open [run.command](./.command/run.command) to start the app, then visit `http://localhost:5173`. Open [check.command](./.command/check.command) to run the typecheck and production build. Both scripts are in the `.command` folder and install dependencies with `npm ci` when needed. Node.js 22 or newer is required.

> **Current status:** Functional comparison and checkout **prototype**. The three preset scenarios use illustrative sample listings, not verified current retailer prices. Custom search returns offers only when Gemini grounding supplies a matching retailer citation and complete price/pack fields; otherwise it returns no offers. The checkout screen, Google Pay TEST button, AP2 mandate, and signed record demonstrate a local test flow. No merchant order is placed and no payment is captured. Confirm product details and final total on the retailer site before buying.

🚀 **Live Cloud Run App (`asia-southeast1`):** https://cartlah-747498597082.asia-southeast1.run.app  
💻 **Public GitHub Repo:** https://github.com/Meaookung144/gcp-justbuildlah  
📄 **License:** [MIT](./LICENSE) · 📋 **Submission & Pitch Kit:** [`docs/SUBMISSION_KIT.md`](./docs/SUBMISSION_KIT.md)

**CartLah** is a zero-PII AI shopping agent for Singapore that catches hidden shipping surcharges, shrinkflation, and fine-print allergens across **Shopee SG**, **Lazada SG**, **FairPrice**, and **Amazon SG**—using **Gemini 4**, **Managed Agents Linux Sandbox Verification**, **Cryptographic AP2 Mandates (HTTP 409 tamper defense)**, **WebMCP**, and **Google Pay TEST (SGD)**.

---

## How to Test in 15 Seconds (Zero Login, Incognito-Ready)

1. Open the live Cloud Run URL (or `http://localhost:8080` locally) in a fresh **Incognito** window—zero sign-in and zero API key prompt required.
2. Click **`Pantry Restock · Oat Milk 6-Pack`** (*Flagship Trap Demo*) right above the fold. Watch the 5-stage pipeline strip run Gemini 4 discovery + live SSE Python verification:
   - **Shopee SG** (`S$18.50` cheapest headline) → caught for **`Hidden +S$8.49 Shipping`** and **`50% Shrinkflation (3 × 1L)`** (`S$9.00/L`, `S$26.99` landed).
   - **Lazada SG** (`S$21.90` headline) → **DISQUALIFIED** for hidden **`Allergen: Skimmed Cow's Milk Powder (3.5%)`**.
   - **FairPrice** (`S$26.40` headline) → flagged for **`Extra Fees +S$5.98`** (`S$3.99` delivery + `S$1.99` small-order fee = `S$32.38` landed).
   - **Amazon SG** (`S$27.90` *highest* headline − `S$2.00` voucher, free Prime SG) → crowned **`VERIFIED WINNER` at `S$25.90` landed (`S$4.32/L`)**.
3. Click **`Approve & Checkout (S$25.90)`** to open the **AP2 Cryptographic Cart Mandate** modal:
   - Click **`Simulate +S$5.00 Merchant Tamper`** → live backend returns **`HTTP 409 PAYMENT BLOCKED`** (`AP2_PRICE_TAMPER_DETECTED`) while preserving the single-use nonce for genuine checkout.
   - Click **`Sign AP2 Mandate & Auto-Fill via WebMCP`** → watch 6 Singapore delivery fields auto-fill locally inside the browser DOM (`0 PII sent to cloud`) via `cartlah_fill_sg_checkout_form` + `cartlah_verify_checkout_total`, then complete with **Google Pay TEST (SGD)** or the 1-click **Incognito Test Wallet** to mint a signed AP2 receipt and inspect `/.well-known/ucp`.

---

## 1. Use of Gemini and Google Services

- **Quota-Safe Gemini 4 Model Routing (`server/geminiSearch.ts`):**
  - **`gemini-4-hydrogen`** — fast Singapore shopping intent extraction with a 4.5s timeout cap (`CONFIG.models.intent`).
  - **`gemini-4-neon` + Google Search Grounding (`googleSearch: {}`)** — custom search accepts only offers with complete price, pack, fee, and matching retailer citation fields. Preset cards remain labeled **Sample Data**.
- **Gemini Managed Agents & Interactions API (`server/verifier.ts`):**
  - Invokes **`client.interactions.create`** (`apiVersion: "v1beta"`, agent **`antigravity-preview-09-2026`**, `environment: "remote"`, 32s timeout cap) to execute a deterministic Python 3 cost, shrinkflation, and allergen audit script inside an isolated remote Google Linux sandbox, returning `interactionId` & `environmentId` directly into the UI Verification Trace.
  - When offline or without `GEMINI_API_KEY`, falls back transparently to real local `python3` (`local-python3-verifier`, installed in the Docker image) and exact TypeScript parity (`deterministic-ts-parity`) labeled `deterministic_fallback`.
- **Google Cloud Run (`asia-southeast1`) + Google Pay TEST (`SGD` / `SG`):**
  - Single-container Node 22 (`node:22-slim` + `python3`) deployment on Cloud Run Singapore (`--allow-unauthenticated`, `--min-instances 1`, `--max-instances 5`, `/healthz` readiness probe, server-side secret isolation).
  - Loads official `https://pay.google.com/gp/p/js/pay.js` in `TEST` mode (`currencyCode: "SGD"`, `countryCode: "SG"`) with an automatic **Incognito Test Wallet** fallback so Incognito judges always complete end-to-end checkout smoothly.

---

## 2. Technical Merit

- **3-Tier Privacy Boundary & Zero-PII Guarantee (`client/src/lib/vault.ts`, `server/privacy.ts`):**
  - **Tier 1 (Cloud-Safe):** Allergies, dietary restrictions, max SGD budget, delivery days, unit-price/shrinkflation toggles — inspectable live inside **`Live Sanitized Cloud Payload Preview`** before sending.
  - **Tier 2 (Browser `localStorage` Only):** Recipient name, `+65` SG mobile, HDB/condo block & street, unit `#`, 6-digit SG postal code, email, and delivery note — **strictly stripped** server-side by `sanitizeForCloud()` (key-pattern + inline SG regex redaction for emails, `+65` numbers, `#XX-XXX` units, NRIC, postal codes) so PII never touches Gemini or remote sandboxes.
  - **Tier 3 (Human-Approved Local Injection):** Injected directly into the 6-field merchant checkout form via least-privilege **WebMCP** tools (`cartlah_fill_sg_checkout_form`, `cartlah_autofill_checkout_field`, `cartlah_verify_checkout_total`) only after explicit AP2 sign-off.
- **Deterministic Closed-Loop Verification (`POST /api/shop/verify` SSE):**
  - Streams structured Server-Sent Events (`phase`, `code`, `stdout`, `stderr`, `trap`, `result`, `done`) into the expandable **`How We Checked It · Live Verification Trace`** panel (showing live math stdout, exact generated Python code, 4 deterministic audit checks, trap audit, and grounding citations).
- **Cryptographic AP2 Mandate & Anti-Tamper Enforcement (`server/ap2.ts`):**
  - `POST /api/ap2/mandate` mints an **HMAC-SHA256** signed cart mandate binding `offerId`, merchant, `SHA-256 itemsHash`, exact `lockedTotalSgd`, single-use `nonce`, and a 5-minute (`300s`) TTL.
  - `POST /api/ap2/complete` validates signature (`timingSafeEqual`), expiry (`410`), single-use nonce replay (`409 AP2_NONCE_REPLAY_DETECTED`), and exact total parity (`|presented - locked| >= 0.01` → **`409 AP2_PRICE_TAMPER_DETECTED`** without burning the nonce so legitimate checkout still succeeds after proving tamper defense).

---

## 3. Execution

- **Live 5-Stage Pipeline Attribution Strip:** `1. Private Vault` → `2. Gemini 4 Search` → `3. Sandbox Verifier` → `4. AP2 Sign-Off` → `5. WebMCP + GPay`, updating live with exact actor badges and wall-clock latency.
- **3 Built-In Singapore Scenarios + Honest Custom Queries:**
  1. **`Pantry Restock · Oat Milk 6-Pack`** (`pantry-restock`) → **Amazon SG** wins (`S$25.90` landed · `S$4.32/L`); catches Shopee `+S$8.49` shipping & 50% shrinkflation + Lazada hidden cow's milk powder.
  2. **`Baby Sensitive Care · Laundry Refill`** (`baby-sensitive-care`) → **FairPrice** wins (`S$32.90` landed · `S$4.57/L`); catches Shopee 58% smaller refill + `S$7.90` bulky fee + Lazada synthetic parfum & MIT.
  3. **`Plant Protein Restock · 2kg Tub`** (`protein-powder-sg`) → **Lazada SG** wins (`S$58.90` landed · `S$2.95/100g`); catches Shopee 908g shrinkflation + 9% overseas GST + FairPrice hidden whey blend.
  - **Anti-Fabrication Custom Search:** Custom queries without live grounded retailer listings refuse to fabricate synthetic offers (verified by automated E2E test `2c`).
- **All 6 Production Endpoints (Single Container on `:8080`):**
  - `GET /api/health` (and container-internal `/healthz`) — Cloud Run health & active model metadata
  - `GET /.well-known/ucp` — Universal Commerce Protocol (`UCP 2026-01`) capability manifest
  - `POST /api/shop/search` — Tier-1 PII sanitization + Gemini 4 search & grounding
  - `POST /api/shop/verify` — SSE streaming Managed Agents / Python 3 deterministic audit
  - `POST /api/ap2/mandate` — Cryptographic HMAC-SHA256 mandate creation (5-min TTL)
  - `POST /api/ap2/complete` — Signature, tamper (`409`), expiry (`410`), and replay (`409`) enforcement + signed AP2 receipt

---

## 4. Wow Factor

- **Double Trap-Catching + Live HTTP 409 Cryptographic Tamper Block:** Watch the *highest* headline sticker (`Amazon SG S$27.90`) beat a `S$18.50` Shopee trap and disqualify a `S$21.90` Lazada allergen trap in a live streaming Python audit—then click **`Simulate +S$5.00 Merchant Tamper`** inside the AP2 modal to watch cryptographic verification halt a rogue checkout surge with **`HTTP 409 PAYMENT BLOCKED`** before a cent is charged, followed by local 6-field WebMCP auto-fill and a signed AP2 receipt.

---

## Repository Structure

```text
gcp-justbuildlah/
├── LICENSE                         # MIT License (mandatory OSI open-source root file)
├── README.md                       # Judging-aligned overview & quickstart
├── .env.example                    # Environment template (zero secrets)
├── Dockerfile                      # Multi-stage Node 22 + Python 3 single-container build (:8080)
├── .dockerignore                   # Keeps Cloud Build context clean & secret-free
├── deploy.sh                       # 1-command Cloud Run deploy (asia-southeast1, public)
├── cloudbuild.yaml                 # Google Cloud Build -> Artifact Registry -> Cloud Run CI/CD
├── package.json                    # Unified ESM scripts: dev, build, start, typecheck, verify:e2e
├── shared/
│   └── types.ts                    # Shared TypeScript contract across server & client
├── server/
│   ├── index.ts                    # Express 5 API + SSE + static dist/client SPA hosting
│   ├── config.ts                   # Env config, quota-safe Gemini 4 model IDs, timeouts
│   ├── privacy.ts                  # Strict Tier-2 PII stripper + inline SG regex redaction
│   ├── scenarios.ts                # 3 SG benchmark scenarios + custom query generator
│   ├── geminiSearch.ts             # gemini-4-hydrogen intent + gemini-4-neon Search Grounding
│   ├── verifier.ts                 # Managed Agents v1beta remote sandbox + Python 3/TS parity
│   ├── ap2.ts                      # HMAC-SHA256 AP2 mandates, 409 tamper & replay protection
│   └── ucp.ts                      # /.well-known/ucp capability manifest builder
├── client/src/
│   ├── App.tsx                     # End-to-end 5-stage CartLah orchestrator
│   ├── components/                 # Navbar, PipelineStrip, ActionDeck, VaultDrawer,
│   │                               # ComparisonMatrix, VerificationTrace, AP2MandateModal,
│   │                               # WebMcpCheckoutStage, ReceiptView, Footer
│   └── lib/                        # api.ts, vault.ts, webmcp.ts, gpay.ts, types.ts
├── scripts/
│   └── verify-e2e.mjs              # Zero-dependency Node 22 E2E test suite (10 checks)
└── docs/
    └── SUBMISSION_KIT.md           # Gavel submission copy, 2:50 video script & Incognito audit
```

---

## Local Development & Verification

### Prerequisites
- Node.js `>= 22.0.0` (and optional `python3` for local deterministic Python verification)
- Optional: `GEMINI_API_KEY` for live Gemini 4 + Managed Agents remote sandbox (runs cleanly in verified snapshot + local Python fallback mode without a key)

### Quickstart
```bash
cp .env.example .env
# Optional: add GEMINI_API_KEY inside .env (NEVER commit .env!)
npm install
npm run dev
```

### Neon chat history

Create a Neon Postgres database, copy its **pooled** connection string with `sslmode=require`, and set `DATABASE_URL` in `.env`. The server creates `chat_history` and its index on the first history request. Previous shopping searches and verification results appear under **History** and can be reopened after a reload. The private preference vault, checkout fields, payment tokens, and receipts are not saved in chat history. History is tied to an anonymous browser ID in local storage, so it does not sync across browsers or devices.

For Cloud Run, create a Google Secret Manager secret named `neon-database-url` containing the connection string, then run `./deploy.sh`. The deploy script mounts it as server-side `DATABASE_URL`. Without `DATABASE_URL`, shopping still works and History displays a setup message.

- Frontend (Vite dev server): `http://localhost:5173`
- Backend (Express API + SSE): `http://localhost:8080`

### Typecheck, Production Build & Automated E2E Verification
```bash
npm run typecheck
npm run build
npm start

# In a second terminal (runs all 10 endpoint, PII, anti-fabrication, SSE, tamper 409 & replay checks)
npm run verify:e2e
```

### Local Docker Container Test (Mirrors Cloud Run `:8080`)
```bash
docker build -t cartlah .
docker run --rm -p 8080:8080 --env-file .env cartlah
```

---

## Deploy with Google Cloud Build CI -> Cloud Run (`asia-southeast1`)

CartLah uses **Google Cloud Build CI (`cloudbuild.yaml`)** as its first-class CI/CD pipeline: every deploy automatically runs `npm ci` → `npm run typecheck` → `npm run build` → client secret-leak check → **live 10-check E2E gate** (`scripts/verify-e2e.mjs`) → multi-stage Docker build & Artifact Registry push (`asia-southeast1`) → public Cloud Run deploy (`--allow-unauthenticated`, `--min-instances 1`) → live `/`, `/api/health` + `/.well-known/ucp` smoke verification.

```bash
# 1. Authenticate with Google Cloud CLI and select your project
gcloud auth login
gcloud config set project <YOUR_GCP_PROJECT_ID>

# 2. Store GEMINI_API_KEY securely in Cloud Secret Manager (recommended — never commit keys)
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-

# 3. One-command Google Cloud Build CI -> Cloud Run deploy (enables APIs, AR repo, IAM, runs CI & live E2E)
./deploy.sh
```

### Continuous GitHub → Google Cloud Build CI Trigger (`main`)
Connect this repository in Cloud Build, then create an automated push-to-`main` trigger:
```bash
gcloud builds triggers create github \
  --name="cartlah-main-ci" \
  --repo-owner="Meaookung144" \
  --repo-name="gcp-justbuildlah" \
  --branch-pattern="^main$" \
  --build-config="cloudbuild.yaml" \
  --region="asia-southeast1"
```

Or run Cloud Build manually without `deploy.sh`:
```bash
gcloud builds submit --config=cloudbuild.yaml \
  --substitutions=_REGION=asia-southeast1,_SERVICE=cartlah,_AR_REPO=cartlah
```
