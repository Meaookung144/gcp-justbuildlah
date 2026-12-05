# Just Build Lah (Gemini 4) — Reusable 4-Hour Full-Stack Scaffold & UX Plan

> **Event:** Just Build Lah (Saturday, 5 Dec 2026) · **Sprint:** 10:45 AM–3:30 PM SGT · **Hard Submit Cutoff:** 4:00 PM SGT  
> **Target Panel:** Prelims (Yangshun Tay / GreatFrontEnd polish, zero-friction Incognito testing, Gavel pairwise wins) + Finals (Fahim Surani / Arize verification trace, Philipp Schmid / Managed Agents & security boundaries, Divya Gehlot / Cloud Run readiness, Thor Schaeff / Gabby Ong / swyx).

---

## 1. Recommended Lean Single-Container Stack

### Primary Default: **Vite + React 19 + TypeScript + Tailwind CSS v4 + Express (Node 22)** — Single Cloud Run Container
**Why this wins a 4-hour sprint over multi-service or Next.js setups:**
- **1 container, 1 port (`0.0.0.0:$PORT`), 1 command deploy (`gcloud run deploy --source .`)**: Express serves both `/api/*` (REST + SSE + WebSocket upgrade) and the built Vite static bundle (`dist/client/`) from a single lightweight `node:22-slim` image.
- **Native SSE + WebSocket support out of the box**: Required if we use streaming pipeline progress (`text/event-stream`) or `gemini-4-live` bidirectional audio (`ws` proxy) without fighting Next.js App Router custom-server or hydration quirks.
- **Shared end-to-end TypeScript types (`shared/schema.ts` with Zod)**: Keeps Gemini 4 structured JSON responses, Pipeline Strip SSE events, and Verification Trace records strictly typed across server and client.
- **Fast rebuilds & low cold start**: Production build completes in ~10s; container starts in <1.2s and stays warm during judging with `--min-instances 1`.

### Drop-In Alternative (Only if Idea Needs Heavy Python Libraries)
- **Vite + React static build served by FastAPI (`uvicorn`) in 1 container** (`python:3.12-slim` + multi-stage `node:22-slim` frontend build). Same single-port `8080` layout, native WebSocket/SSE, and direct `google-genai` Python SDK (`v1beta` Managed Agents + local deterministic Python checks).

| Stack Option | 1-Command Cloud Run | Native Live WebSocket + SSE | Build Speed & Debug Safety | When to Pick |
| :--- | :---: | :---: | :---: | :--- |
| **Vite React + Express (Node 22)** *(Default)* | ✓ | ✓ | ✓ | Default for 90% of ideas (UI, Audio, Live API, Managed Agents) |
| **Vite React + FastAPI (Python 3.12)** | ✓ | ✓ | ✓ | Only if core logic needs Python-native PDF/DSP/scientific packages |
| **Next.js App Router (`standalone`)** | ✓ | — *(needs custom server for WS)* | — *(SSR/hydration overhead)* | Skip unless zero WebSockets and team strongly prefers Next.js |

---

## 2. Target Repository Layout (Zero-Clutter, Judge-Readable)

```text
gcp-justbuildlah/
├── LICENSE                      # MIT License (mandatory OSI open-source root file)
├── README.md                    # Live Cloud Run URL on Line 1 + 4 criteria headings verbatim
├── .env.example                 # Template only — zero real secrets
├── .gitignore                   # Blocks .env*, *.json keys, dist/, node_modules/
├── Dockerfile                   # Multi-stage Node 22 build -> single container on $PORT
├── .dockerignore                # Excludes node_modules, .git, .env*, local docs
├── package.json                 # Single root scripts: dev, build, start, typecheck
├── shared/
│   └── schema.ts                # Shared Zod schemas: PipelineEvent, VerificationTrace, ApprovalPayload
├── server/
│   ├── index.ts                 # Express + optional WS server, /healthz, static SPA fallback
│   ├── lib/
│   │   ├── gemini.ts            # Quota-safe router (hydrogen -> neon -> managed agent v1beta)
│   │   ├── verifier.ts          # Deterministic checks (math, regex/substring anchors, schema)
│   │   └── guardrails.ts        # Payload limits, IP rate limit, secret redaction helper
│   ├── routes/
│   │   ├── run.ts               # POST /api/run (SSE stream: stage events + result + trace)
│   │   ├── approve.ts           # POST /api/approve (executes action ONLY after explicit confirm)
│   │   └── samples.ts           # GET /api/samples (1-click realistic + adversarial fixtures)
│   └── fixtures/                # Clean synthetic/public sample data (media/docs/JSON)
└── client/
    ├── index.html
    └── src/
        ├── App.tsx              # Above-the-fold layout shell (Navbar + Action Deck + Results)
        ├── components/
        │   ├── Navbar.tsx       # Brand, asia-southeast1 live pill, model badge, GitHub link
        │   ├── ActionDeck.tsx   # Side-by-side 1-Click Sample Demo + Real Custom Input
        │   ├── PipelineStrip.tsx# Live "What Gemini Handles" 4-stage attribution strip
        │   ├── ResultStage.tsx  # Domain-specific "Wow Moment" interactive output
        │   ├── VerificationTrace.tsx # Expandable "How We Checked It" mini-Arize trace panel
        │   ├── ApprovalGateModal.tsx # Explicit Human Approval Gate preview & confirm modal
        │   └── Footer.tsx       # GitHub repo link, MIT license, Cloud Run + Gemini 4 credits
        └── hooks/
            └── usePipelineRun.ts# SSE stream consumer -> reactive stages, trace, and result
```

---

## 3. Above-the-Fold UX & GreatFrontEnd Polish Checklist (Prelims Lens)

Designed so a Prelims judge (e.g., Yangshun Tay) opening the Cloud Run URL in an **Incognito browser** reaches the **Wow moment in ≤ 15 seconds with 1 click**:

### Visual & Layout Discipline
- [ ] **Clean, high-contrast editorial UI**: Crisp light surface (`#FAFAFB` canvas, `#FFFFFF` cards, `1px solid #E5E7EB` borders, `#111827` primary ink, `#0F766E` / `#2563EB` single accent, `#059669` verified green, `#D97706` discrepancy amber). Avoid generic neon-purple dark-mode "AI slop".
- [ ] **Typography hierarchy**: Clean sans (`Inter` / system UI) for copy + monospace (`JetBrains Mono`) with `tabular-nums` for latencies, `[MM:SS]` timestamps, confidence scores, and sandbox logs.
- [ ] **Above-the-fold completeness (`1280×800` & `1440×900`)**: Navbar (`56px`), 1-line value proposition, **Split Action Deck**, and **Live Pipeline Strip** all fit cleanly above the fold without scrolling.
- [ ] **Zero login / zero API key prompt**: Works immediately in Incognito using server-side `GEMINI_API_KEY`.

### Split Action Deck (Side-by-Side)
- [ ] **Left Card — 1-Click Sample Demo (Primary Focus)**:
  - Prominent primary CTA button: **`Try Sample Demo (1-Click)`** (pre-loaded, recognizable everyday scenario; runs the **real** Gemini 4 + verification pipeline live, never a fake canned output).
  - Secondary pill button right beside it: **`Try Tricky / Edge Case`** (built-in adversarial or messy input—e.g., hidden math error, spoofed claim, noisy audio—proving the verifier actually catches failures).
  - Optional 3rd pill: **`Clean Baseline`** (proves low false-positive rate).
- [ ] **Right Card — Real Custom Input**:
  - Instant drag-and-drop / file picker / mic record / paste box directly beside the sample controls so judges can test their own input in 1 step.
  - Inline format hints, max file size guard, and instant validation before sending.

### Interaction & Resilience Polish
- [ ] **Instant feedback (<300ms)**: Clicking Run immediately transitions the Pipeline Strip to Stage 1 (`running`) and renders structured skeletons—never a frozen button or blank spinner.
- [ ] **Readable error recovery**: If Gemini or a remote sandbox times out, show a clean inline banner with exact stage failed + 1-click **Retry** (never raw stack traces or silent failures).
- [ ] **Desktop + mobile responsive**: Stacks cleanly from 2-column desktop to 1-column mobile with zero horizontal scroll.

---

## 4. Three Reusable Judging-Proof Components (Finals Lens)

### Component A: Live Gemini Pipeline Attribution Strip (`PipelineStrip.tsx`)
*Directly satisfies Criterion 1 ("Show which part Gemini handles and how the services support it").*

```text
[1. Ingest & Extract]  ──▶  [2. Reason & Cross-Check]  ──▶  [3. Deterministic Verify]  ──▶  [4. Human Approval Gate]
  gemini-4-hydrogen           gemini-4-neon (high)          Managed Agent / Sandbox         User Confirm Required
  ✓ 620ms                     ✓ 1,840ms                     ✓ 3/3 checks · 1,120ms          ⏳ Ready for review
```

- Driven by real Server-Sent Events (`event: stage_update`) emitted as each backend step starts and finishes.
- Displays the exact **model ID / GCP service badge** (`gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-live`, `Managed Agent Sandbox`, `Cloud Run asia-southeast1`) and real wall-clock latency (`ms`).
- Includes a subtle **"What Gemini Handles"** micro-caption on each stage so judges never have to guess where Gemini ends and deterministic code begins.

### Component B: Expandable "How We Checked It" Verification Trace (`VerificationTrace.tsx`)
*Directly satisfies Criterion 2 ("Explain a hard part you got working and how you checked it") and Fahim Surani (Arize AI) observability standards.*

- **Collapsed Summary Header (Always visible on results)**:
  - Status pill: `Verified · 4/4 Checks Passed` (green) OR `Discrepancy Caught · 1 Flagged` (amber)
  - Summary metrics: `Grounding: 100% anchored` · `Total: 3.6s` · `Model Route: hydrogen → neon`
  - Toggle button: `Inspect Verification Trace ▾`
- **Expanded Trace Body (3 crisp tabs or stacked sections)**:
  1. **Deterministic Checks Log**: Table of `{ check_name, method, expected, observed, status }` (e.g., Python sandbox math recalculation, verbatim substring anchor match, schema validation, contradiction check).
  2. **Source Evidence Anchors**: Clickable citations that prove zero hallucination—either `[MM:SS – MM:SS]` buttons that seek an HTML5 `<audio>`/`<video>` player to the exact segment and auto-pause, or verbatim highlighted quotes linked to the source document.
  3. **Execution Span Waterfall**: Per-step spans (`stage`, `model_or_service`, `thinking_level`, `latency_ms`, `interaction_id` / `sandbox_env_id` if Managed Agents used, `tokens_in/out`). No API keys or raw secrets ever enter the trace payload.

### Component C: Human Approval Gate Modal (`ApprovalGateModal.tsx`)
*Directly satisfies Official Rule 7 ("Human Approval Pattern") and Philipp Schmid's agent security boundary guidance.*

- Guards every external or state-mutating action (sending an email/WhatsApp/message, publishing a report, exporting/applying a patch, saving an external record).
- **Modal Structure**:
  1. **Action Summary Banner**: Target destination + irreversible/external-effect badge.
  2. **Editable Side-by-Side Preview**: Exact outgoing content or before/after diff the user can tweak before approving.
  3. **Verification Status Callout**: Pulls live status from `VerificationTrace` (warns prominently if any check is `FLAGGED` or `UNVERIFIED`).
  4. **Explicit Controls**: `Approve & Execute` (primary) · `Keep Editing` · `Cancel`.
- Executing calls `POST /api/approve` and appends a timestamped `human_approved` span to the Verification Trace so the audit trail is visible on screen.

---

## 5. Gemini 4 Routing, Managed Agents & Quota-Safe Backend Contract

### Model Routing Rules (`server/lib/gemini.ts`)
- **Fast interactive extraction / intake / UI classification:** `gemini-4-hydrogen` (`thinkingLevel: "low"` or `"medium"`) — protects the `$50` credit budget and keeps latency crisp.
- **Core reasoning / cross-modal contradiction check / structured synthesis:** `gemini-4-neon` (`thinkingLevel: "high"`).
- **Real-time voice (if Audio track chosen):** `gemini-4-live` via server-side WebSocket proxy or server-minted ephemeral token (`GEMINI_API_KEY` stays strictly server-side).
- **Managed Agents (if Managed Agents prize targeted):** `@google/genai` with `apiVersion: "v1beta"`, `client.interactions.create({ agent: "antigravity-preview-09-2026", environment: "remote", ... })`, storing `interaction.id` and `interaction.environment_id` for stateful follow-ups and displaying them in the Verification Trace.
- **Budget & Abuse Caps:** Enforce server-side `maxOutputTokens`, max upload size (e.g., `10 MB`), and a lightweight per-IP rate limiter (`20 runs / 10 min`) so public traffic cannot exhaust credits during judging.

### Unified SSE Event Contract (`shared/schema.ts`)
```ts
export type StageStatus = "idle" | "running" | "verified" | "flagged" | "error";

export interface PipelineStageEvent {
  stageId: "ingest" | "reason" | "verify" | "gate";
  label: string;
  actor: string;          // e.g. "gemini-4-hydrogen" | "gemini-4-neon" | "Managed Agent Sandbox"
  status: StageStatus;
  latencyMs?: number;
  detail?: string;
}

export interface VerificationCheck {
  id: string;
  name: string;
  method: "sandbox_python" | "timestamp_anchor" | "substring_grounding" | "cross_modal" | "schema";
  status: "pass" | "caught" | "warn";
  summary: string;
  evidence?: { startSec?: number; endSec?: number; quote?: string; computed?: string };
}

export interface VerificationTrace {
  runId: string;
  overallStatus: "verified" | "discrepancy_caught" | "partial";
  totalLatencyMs: number;
  groundingCoveragePct: number;
  checks: VerificationCheck[];
  spans: Array<{
    stage: string;
    service: string;
    thinkingLevel?: string;
    latencyMs: number;
    interactionId?: string;
    environmentId?: string;
  }>;
  humanApproval?: {
    required: boolean;
    status: "pending" | "approved" | "cancelled";
    approvedAt?: string;
    actionSummary?: string;
  };
}
```

---

## 6. Cloud Run Readiness, Security & Open-Source Hygiene

### Single-Container `Dockerfile` Template (`node:22-slim`)
```dockerfile
FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server/fixtures ./server/fixtures
EXPOSE 8080
CMD ["node", "dist/server/index.js"]
```

### Mandatory Production & Compliance Checklist
- [ ] **Bind correctly**: Server listens on `Number(process.env.PORT) || 8080` on host `0.0.0.0`.
- [ ] **Health endpoint**: `GET /healthz` returns HTTP `200` with `{ status: "ok", service: process.env.K_SERVICE ?? "local", region: "asia-southeast1", uptimeSec }`.
- [ ] **1-Command Deploy (`asia-southeast1`)**:
  ```powershell
  gcloud run deploy justbuildlah-app `
    --source . `
    --region asia-southeast1 `
    --allow-unauthenticated `
    --min-instances 1 `
    --max-instances 5 `
    --timeout 300 `
    --memory 1Gi `
    --set-env-vars "NODE_ENV=production,GITHUB_REPO_URL=https://github.com/meaookung144/gcp-justbuildlah" `
    --set-secrets "GEMINI_API_KEY=gemini-api-key:latest"
  ```
  *(Add `--session-affinity` if using `gemini-4-live` WebSockets. During fast early iterations before Secret Manager is configured, pass `--set-env-vars "GEMINI_API_KEY=$env:GEMINI_API_KEY"` from the shell—never inside git or Dockerfile.)*
- [ ] **Zero client-side secret leaks**: Never prefix secrets with `VITE_` or `NEXT_PUBLIC_`; verify `dist/client/` contains zero occurrences of `AIza` or `GEMINI_API_KEY`.
- [ ] **Open-source compliance**: Root `LICENSE` (`MIT`), `.env.example`, and visible **GitHub Repo** link in both `Navbar.tsx` and `Footer.tsx` (`https://github.com/meaookung144/gcp-justbuildlah`).
- [ ] **Pre-submit secret scan (PowerShell)**:
  ```powershell
  git log -p | Select-String -Pattern "AIza[0-9A-Za-z\-_]{20,}|GEMINI_API_KEY\s*=\s*\S+"
  ```
  Must return **zero** matches before making repo public / submitting.

---

## 7. 4-Hour Sprint Execution Schedule (10:45 AM – 3:45 PM SGT)

| Time (SGT) | Milestone | Deliverable / Gate |
| :--- | :--- | :--- |
| **10:45 – 11:10** | **Scaffold + Early Cloud Run Deploy** | Repo init, MIT `LICENSE`, `.env.example`, `/healthz`, Dockerfile, **first live `asia-southeast1.run.app` deploy verified** |
| **11:10 – 12:30** | **Core Gemini 4 + Verifier Engine** | `gemini.ts` routing (`hydrogen` → `neon` / `live` / Managed Agents `v1beta`), SSE `/api/run`, deterministic `verifier.ts`, 2 real sample fixtures (standard + adversarial) |
| **12:30 – 1:45** | **Polished Frontend + 3 Proof Modules** | Above-the-fold `ActionDeck`, live `PipelineStrip`, signature **Wow** output, expandable `VerificationTrace`, `ApprovalGateModal`, Navbar/Footer GitHub links |
| **1:45 – 2:30** | **Custom Input + Visual Polish + Warm Deploy** | End-to-end custom input flow, error states, GreatFrontEnd visual polish pass, re-deploy Cloud Run with `--min-instances 1` |
| **2:30 – 2:45** | **Self-Audit (`/40`) + Incognito Check** | Verify `<15s` 1-Click Sample flow in fresh Incognito window, zero console errors, adversarial sample triggers `CAUGHT` badge |
| **2:45 – 3:25** | **Demo Video Recording (`≤ 2:55`)** | 10s hook directly on live Cloud Run URL → complete workflow + Wow moment → Gemini & Verification Trace → edge case → closing payoff |
| **3:25 – 3:40** | **Final Compliance & Secret Audit** | `README.md` with 4 criteria headings verbatim, `git log -p` secret scan clean, Incognito check of Cloud Run + GitHub + Video links |
| **3:45 PM** | **Submit on Gavel (15-min Buffer)** | Triple-check registered track link, max 2 special awards, submit before **4:00 PM hard lock** |
