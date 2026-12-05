<div align="center">

<img src="./public/cartlah-mark.svg" alt="CartLah logo" width="88" height="88" />

# CartLah

### See the full cost before you choose.

**A private AI shopping agent for Singapore** that finds hidden shipping fees, shrinkflation and fine-print allergens across Shopee SG, Lazada SG, FairPrice and Amazon SG, without sending your personal details to the cloud.

<br />

[![Live app](https://img.shields.io/badge/▶_Try_it_live-cartlah.cloud.run-1a73e8?style=for-the-badge)](https://cartlah.cloud.run)

<br />

![Gemini 4](https://img.shields.io/badge/Gemini_4-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Cloud Run](https://img.shields.io/badge/Cloud_Run-asia--southeast1-4285F4?style=flat-square&logo=googlecloud&logoColor=white)
![Node 22](https://img.shields.io/badge/Node-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-34A853?style=flat-square)

**[🌐 Live app](https://cartlah.cloud.run)** · **[🚀 Quickstart](#-quickstart)** · **[🧠 How it works](#-how-it-works)** · **[🔌 API](#-api)** · **[☁️ Deploy](#%EF%B8%8F-deploy-to-cloud-run)**

<br />

<img src="./videos/cartlah-promo/assets/ui/landing.png" alt="CartLah home screen" width="100%" />

</div>

---

> [!NOTE]
> **CartLah is a working prototype.** The three preset scenarios use illustrative sample listings, not current retailer prices. A custom search shows an offer only when Gemini grounding returns a matching retailer source with complete price and pack details; otherwise it shows none. Checkout and payment are test simulations: no retailer order is placed and no card is charged. Always confirm the final total on the retailer's site.

## ✨ Why CartLah

The cheapest sticker price is often not the cheapest order. CartLah checks what you would actually pay.

| | Trap | What CartLah does |
| :-: | :-- | :-- |
| 🚚 | **Hidden shipping and fees** | Adds delivery, small-order and bulky-item fees to get the real landed total in SGD |
| 📦 | **Shrinkflation** | Compares price per litre or per 100 g, so a smaller pack can't pass as a deal |
| 🥛 | **Fine-print allergens** | Reads ingredient lists for hidden dairy, whey, fragrance and other aliases you've flagged |
| 🔒 | **Personal data** | Keeps your name, phone, address and postal code in your browser; only safe preferences go to Gemini |

## 🎬 Try it in 15 seconds

No login and no API key needed. It works in an Incognito window.

1. Open **[cartlah.cloud.run](https://cartlah.cloud.run)**.
2. Pick **Find lactose-free oat milk for less**.
3. Watch CartLah compare four shops and check each one:

| Shop | Sticker | What it found | Result |
| :-- | --: | :-- | :-: |
| Shopee SG | S$18.50 | +S$8.49 shipping and a pack half the size (3 × 1 L) | ⚠️ S$26.99 landed |
| Lazada SG | S$21.90 | Skimmed cow's milk powder in the ingredients | ❌ Disqualified |
| FairPrice | S$26.40 | +S$5.98 in delivery and small-order fees | ⚠️ S$32.38 landed |
| **Amazon SG** | S$27.90 | S$2.00 voucher, free delivery | ✅ **S$25.90 · S$4.32/L** |

The highest sticker price wins. Open **How we checked** to see the verification steps, the code that ran and its output.

## 🧠 How it works

```mermaid
flowchart LR
    A["🔒 Private Vault<br/><sub>browser only</sub>"] -->|safe preferences| B["🔍 Gemini 4 Search<br/><sub>grounded offers</sub>"]
    B --> C["🧪 Verifier<br/><sub>Python cost and allergen audit</sub>"]
    C --> D["📊 Comparison<br/><sub>landed cost and unit price</sub>"]
    D --> E["✍️ AP2 Mandate<br/><sub>signed, tamper-proof total</sub>"]
```

<details>
<summary><b>🔒 Three-tier privacy boundary</b></summary>

<br />

| Tier | What | Where it goes |
| :-- | :-- | :-- |
| **1 · Cloud-safe** | Allergies, diet, budget, delivery days, unit-price preferences | Sent to Gemini (you can preview the exact payload) |
| **2 · Browser only** | Name, +65 mobile, block, unit, postal code, email, delivery note | `localStorage` only; also stripped on the server by `sanitizeForCloud()` |
| **3 · Local fill** | Checkout form fields | Filled in the browser only after you approve |

The server-side sanitizer removes PII by key and with Singapore-specific patterns (emails, +65 numbers, `#XX-XXX` units, NRIC, postal codes) as a second line of defence.

</details>

<details>
<summary><b>🔍 Gemini 4 search and grounding</b></summary>

<br />

- **`gemini-4-hydrogen`** turns your question into a structured shopping intent (4.5 s timeout).
- **`gemini-4-neon` with Google Search grounding** finds offers. An offer is kept only if it has a matching retailer citation and complete price, pack and fee fields. CartLah never invents an offer.

Model IDs can be changed with environment variables (see `server/config.ts`).

</details>

<details>
<summary><b>🧪 Deterministic verification</b></summary>

<br />

`POST /api/shop/verify` streams Server-Sent Events (`phase`, `code`, `stdout`, `stderr`, `trap`, `result`, `done`) while a Python script computes landed cost, unit price, shrinkflation and allergen matches.

- With `GEMINI_API_KEY`, it runs in a remote Google Linux sandbox through the Gemini Managed Agents Interactions API (`v1beta`).
- Without a key, it falls back to local `python3`, then to an exact TypeScript port, and labels the result as a fallback.

</details>

<details>
<summary><b>✍️ AP2 cart mandates</b></summary>

<br />

- `POST /api/ap2/mandate` signs a mandate with **HMAC-SHA256** that binds the offer, merchant, a SHA-256 hash of the items, the locked SGD total and a single-use nonce. It expires after 5 minutes.
- `POST /api/ap2/complete` checks the signature (constant-time), expiry (**410**), nonce replay (**409** `AP2_NONCE_REPLAY_DETECTED`) and total (**409** `AP2_PRICE_TAMPER_DETECTED` if the price moves by S$0.01 or more). A tamper attempt does not use up the nonce, so the genuine checkout can still go through.

</details>

## 🧺 Built-in scenarios

| Scenario | Winner | Traps caught |
| :-- | :-- | :-- |
| 🥛 **Oat milk 6-pack** | Amazon SG · S$25.90 · S$4.32/L | Shopee +S$8.49 shipping and 50% smaller pack · Lazada hidden milk powder |
| 👶 **Baby laundry refill** | FairPrice · S$32.90 · S$4.57/L | Shopee 58% smaller refill and S$7.90 bulky fee · Lazada synthetic fragrance and MIT |
| 💪 **Plant protein 2 kg tub** | Lazada SG · S$58.90 · S$2.95/100 g | Shopee 908 g pack and 9% overseas GST · FairPrice hidden whey |

> Preset scenarios use sample data and are labelled as such in the app.

## 🚀 Quickstart

**Requirements:** Node.js 22 or newer. `python3` is optional (used for local verification).

```bash
git clone https://github.com/Meaookung144/gcp-justbuildlah.git
```

```bash
cd gcp-justbuildlah && cp .env.example .env && npm install
```

```bash
npm run dev
```

| | URL |
| :-- | :-- |
| 🖥️ App (Vite) | http://localhost:5173 |
| ⚙️ API (Express) | http://localhost:8080 |

On macOS you can also double-click [`Start CartLah.command`](./Start%20CartLah.command), or use the scripts in [`.command/`](./.command): `run`, `dev`, `check` and `deploy`.

### Environment variables

| Variable | Required | Purpose |
| :-- | :-: | :-- |
| `GEMINI_API_KEY` | – | Live Gemini search and the remote sandbox. Without it, CartLah uses sample data and local verification. |
| `AP2_HMAC_SECRET` | – | Secret for signing mandates. If unset, a random one is created at startup. |
| `DATABASE_URL` | – | Neon Postgres pooled URL (`sslmode=require`) for search history. |
| `GEMINI_MODEL_FAST` / `GEMINI_MODEL_REASON` | – | Override the default model IDs. |
| `PORT` | – | Defaults to `8080`. |

> [!WARNING]
> Keep keys on the server. Never commit `.env`, and never give a secret a `VITE_` prefix.

### Search history (optional)

Set `DATABASE_URL` to a Neon pooled connection string. The server creates the `chat_history` table on first use. History is tied to an anonymous browser ID and stores searches and results only. Your vault, checkout details and payment tokens are never saved.

### Check and test

```bash
npm run typecheck && npm run build
```

```bash
npm start
```

Then, in a second terminal, run the end-to-end checks (endpoints, PII stripping, no invented offers, SSE, tamper and replay):

```bash
npm run verify:e2e
```

### Docker

```bash
docker build -t cartlah . && docker run --rm -p 8080:8080 --env-file .env cartlah
```

## 🔌 API

| Method | Endpoint | Description |
| :-: | :-- | :-- |
| `GET` | `/api/health` | Health check and active models |
| `GET` | `/.well-known/ucp` | Universal Commerce Protocol capability manifest |
| `POST` | `/api/shop/search` | Sanitize preferences, then search with Gemini |
| `POST` | `/api/shop/verify` | Stream the verification audit (SSE) |
| `POST` | `/api/ap2/mandate` | Create a signed cart mandate (5-minute TTL) |
| `POST` | `/api/ap2/complete` | Check signature, tamper, expiry and replay; return a signed receipt |
| `GET` · `POST` | `/api/history` · `/api/history/:id` | List, save and load search history |

## ☁️ Deploy to Cloud Run

`deploy.sh` runs the full pipeline through Cloud Build ([`cloudbuild.yaml`](./cloudbuild.yaml)):

`npm ci` → typecheck → build → secret-leak check → E2E checks → Docker build → Artifact Registry → Cloud Run (`asia-southeast1`) → live smoke test

```bash
gcloud auth login && gcloud config set project <YOUR_GCP_PROJECT_ID>
```

```bash
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-
```

```bash
./deploy.sh
```

For history on Cloud Run, also create a Secret Manager secret named `neon-database-url`; `deploy.sh` mounts it as `DATABASE_URL`.

<details>
<summary><b>Deploy automatically on every push to <code>main</code></b></summary>

<br />

```bash
gcloud builds triggers create github \
  --name="cartlah-main-ci" \
  --repo-owner="Meaookung144" \
  --repo-name="gcp-justbuildlah" \
  --branch-pattern="^main$" \
  --build-config="cloudbuild.yaml" \
  --region="asia-southeast1"
```

Or run Cloud Build by hand:

```bash
gcloud builds submit --config=cloudbuild.yaml --substitutions=_REGION=asia-southeast1,_SERVICE=cartlah,_AR_REPO=cartlah
```

</details>

## 🗂️ Project structure

```text
gcp-justbuildlah/
├── client/src/
│   ├── App.tsx                 # Main app flow
│   ├── components/             # ActionDeck, ComparisonMatrix, VerificationTrace,
│   │                           # HowWeChecked, VaultDrawer, HistorySidebar, …
│   └── lib/                    # api, vault, history, humanize, types
├── server/
│   ├── index.ts                # Express 5 API, SSE and static hosting
│   ├── geminiSearch.ts         # Intent extraction and grounded search
│   ├── verifier.ts             # Managed Agents sandbox with Python/TS fallback
│   ├── privacy.ts              # PII sanitizer
│   ├── ap2.ts                  # HMAC mandates, tamper and replay protection
│   ├── ucp.ts                  # /.well-known/ucp manifest
│   ├── history.ts              # Neon Postgres history
│   ├── scenarios.ts            # Preset Singapore scenarios
│   └── config.ts               # Env config, models and timeouts
├── shared/types.ts             # Types shared by client and server
├── scripts/verify-e2e.mjs      # End-to-end checks
├── videos/cartlah-promo/       # Promo video (HyperFrames)
├── Dockerfile · cloudbuild.yaml · deploy.sh
└── docs/SUBMISSION_KIT.md      # Hackathon submission notes
```

---

<div align="center">

Built for **JustBuildLah with Gemini 4** · Singapore · December 2026

**[cartlah.cloud.run](https://cartlah.cloud.run)** · [GitHub](https://github.com/Meaookung144/gcp-justbuildlah) · [MIT License](./LICENSE)

</div>
