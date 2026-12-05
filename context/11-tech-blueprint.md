# Just Build Lah (Gemini 4) — Copy-Paste Technical Blueprint

> **Sprint Window:** Saturday 5 Dec 2026 · Build Sprint `10:45 AM – 3:30 PM SGT` · Hard Gavel Cutoff `4:00 PM SGT`  
> **Budget:** `$50 USD` GCP Credits · **Region:** `asia-southeast1` (Singapore)  
> **Goal:** Copy-paste-ready architecture for **Stack A (Managed Agents + Gemini 4)**, **Stack B (Gemini Audio / Live API + Gemini 4)**, and **Cloud Run Production Deploy** so coding starts at `10:45 AM` with zero setup friction.

---

## 0. Fast Stack Decision & Single-Container Pattern

Deploy **one single Cloud Run container** that serves both the built frontend (`dist/` static files) and the API/WebSocket backend on `0.0.0.0:$PORT` (`8080`).

- **Why single container?** Zero CORS bugs, one live `*.asia-southeast1.run.app` URL, one `gcloud run deploy`, zero client-side API keys, and WebSockets work on the exact same origin (`wss://...`).
- **Recommended runtime:**
  - Pick **Node 22 + TypeScript (`@google/genai` + `express` + `ws` + Vite React)** if using **Stack B** or **Hybrid A+B** (native `ws` streaming + shared TypeScript types across UI and server).
  - Pick **Python 3.12 (`google-genai` + `fastapi` + `uvicorn` + Vite React)** if doing heavy local data/PDF/sandbox helpers in **Stack A**.
  - Below includes copy-paste code for **both SDKs** for Stack A and a full Node 22 WebSocket proxy + React audio client for Stack B.

### Stack-to-Special-Award Mapping (Max 2 Checkboxes on Gavel)

| Stack | Special Awards (Max 2) | Best Candidate Projects | Core Finals Judge Alignment |
| :--- | :--- | :--- | :--- |
| **Stack A** | `Best Use of Managed Agents` + `Best Use of Gemini 4` | **FixProof (BugReplay)**, **ContractGuard SG** | **Philipp Schmid** (Interactions API, remote sandbox, credential boundary), **Fahim Surani** (Verification Trace), **swyx** (model routing) |
| **Stack B** | `Best Use of Gemini Audio` + `Best Use of Gemini 4` | **DialekCare (KopiBridge)**, **ScamShield Live** | **Thor Schaeff** (Live API & multimodal craft), **Gabby Ong** (everyday utility), **Yangshun Tay** (responsive UI) |
| **Hybrid A+B** | `Best Use of Gemini Audio` + `Best Use of Managed Agents` | **HawkerVoice Ops** | Combines `[MM:SS]` audio grounding + remote Python sandbox reconciliation |

---

## 1. Stack A — Managed Agents + Gemini 4

### Architecture Flow

```mermaid
flowchart LR
    UI["Web UI (1-Click Sample / Upload)"] --> API["Cloud Run API (Holds GEMINI_API_KEY)"]
    API --> H["gemini-4-hydrogen (low/med thinking)<br/>Fast intake & UI preview"]
    API --> N["gemini-4-neon (high thinking)<br/>Multimodal extraction & planning"]
    N --> MA["Interactions API (v1beta)<br/>antigravity-preview-09-2026<br/>environment='remote' Linux Sandbox"]
    MA --> V["Deterministic Verifier +<br/>VerificationTrace JSON"]
    V --> Gate["Human Approval Gate UI<br/>(Side-by-side preview)"]
    Gate -- "Explicit User Click" --> Out["Final Action / Export / PR Diff"]
```

### 1.1 Model Routing & Quota-Safe Policy

| Pipeline Stage | Model / Agent | Thinking Level | `maxOutputTokens` | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Fast Intake / Streaming Status / Quick Q&A | `gemini-4-hydrogen` | `low` or `medium` | `1024` | Sub-second interactive UI; protects `$50` credit budget |
| Core Multimodal Extraction / Cross-Check | `gemini-4-neon` | `high` | `4096` | Structured JSON extraction, contradiction detection, planning |
| Deterministic Code / Math / Repo Verification | `antigravity-preview-09-2026` (`v1beta`, `environment="remote"`) | Managed | Managed | Isolated cloud Linux sandbox running Python/Node/pytest checks |
| *Avoid in live loops* | `gemini-4-carbon` | — | — | Too slow & expensive for interactive hackathon loops |

### 1.2 Shared Verification Trace & Approval Gate JSON Contract

Use this exact contract across backend and frontend so the **"How Gemini Powers This"** pipeline strip and expandable **"Verification Trace / How We Checked It"** panel (mini-Arize trace) render cleanly for every run.

```ts
// shared/verification-contract.ts
export type StageStatus = "pending" | "running" | "passed" | "warning" | "failed";

export interface PipelineStage {
  id: string;
  label: string;                // e.g. "Multimodal Extraction"
  modelOrService: string;       // e.g. "gemini-4-neon" | "antigravity-preview-09-2026 (remote sandbox)"
  thinkingLevel?: "low" | "medium" | "high" | "xhigh" | "managed";
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
  status: StageStatus;
  summary: string;
}

export interface DeterministicCheck {
  checkId: string;              // e.g. "gst_math_recalc" | "pytest_repro"
  description: string;
  passed: boolean;
  expected?: string;
  actual?: string;
  evidence: string;             // stdout line, formula result, or assertion proof
}

export interface GroundingAnchor {
  claimId: string;
  claimText: string;
  sourceType: "audio_timestamp" | "video_frame" | "doc_substring";
  exactQuote: string;
  startSec?: number;            // for audio/video playback seek
  endSec?: number;
  pageNumber?: number;          // for PDF/doc
  verifiedInSource: boolean;    // deterministic check: substring exists OR 0 <= start < end <= duration
}

export interface ContradictionItem {
  id: string;
  severity: "high" | "medium" | "low";
  sourceA: string;              // e.g. "Spoken audio [00:14]" or "Invoice subtotal"
  sourceB: string;              // e.g. "Pill bottle label" or "Python sandbox recalculation"
  explanation: string;
  dollarImpact?: number;
}

export interface HumanApprovalGate {
  draftActionId: string;
  status: "pending_human_approval" | "approved" | "rejected";
  actionType: "send_counter_offer" | "export_pr_diff" | "send_care_card" | "report_scam";
  riskSummary: string;          // e.g. "External communication — requires your explicit review"
  previewTitle: string;
  previewBody: string;          // side-by-side diff, email draft, or structured payload
  approvedAt?: string;
}

export interface VerificationTrace {
  traceId: string;
  createdAt: string;
  overallVerdict: "verified" | "discrepancies_found" | "needs_review";
  isSampleDemo: boolean;
  pipelineStages: PipelineStage[];
  sandbox?: {
    interactionId: string;
    environmentId: string;
    status: "completed" | "running" | "failed" | "skipped";
    deterministicChecks: DeterministicCheck[];
    rawLogSnippet?: string;     // truncated to <= 2000 chars for UI
  };
  groundingAnchors: GroundingAnchor[];
  contradictions: ContradictionItem[];
  approvalGate: HumanApprovalGate;
}
```

### 1.3 Stack A Backend — TypeScript (`@google/genai`, Node 22+)

```bash
npm install @google/genai express cors zod dotenv
npm install -D typescript tsx @types/express @types/node
```

```ts
// server/stackA.ts
import { GoogleGenAI, Type } from "@google/genai";
import crypto from "node:crypto";
import type { VerificationTrace, DeterministicCheck, GroundingAnchor } from "../shared/verification-contract";

// Standard client for Gemini 4 generateContent (planner/executor)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// Dedicated v1beta client REQUIRED for Managed Agents (Interactions API)
const agentsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  apiVersion: "v1beta",
});

// In-memory store for Human Approval Gate drafts (sufficient for hackathon single-instance; swap for Firestore if scaling)
const pendingDrafts = new Map<string, VerificationTrace>();

/**
 * Step 1 (Executor): Fast intake / classification with gemini-4-hydrogen
 */
export async function fastIntakeClassify(rawInput: string) {
  const t0 = Date.now();
  const res = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `Classify this input in 1 sentence and list up to 3 verification checks needed:\n\n${rawInput.slice(0, 6000)}`,
    config: {
      thinkingConfig: { thinkingLevel: "low" },
      maxOutputTokens: 512,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
          checksNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["category", "summary", "checksNeeded"],
      },
    },
  });

  return {
    data: JSON.parse(res.text || "{}"),
    latencyMs: Date.now() - t0,
    usage: res.usageMetadata,
  };
}

/**
 * Step 2 (Planner): Deep extraction + grounding with gemini-4-neon (high thinking)
 */
export async function deepPlanAndExtract(rawInput: string) {
  const t0 = Date.now();
  const res = await ai.models.generateContent({
    model: "gemini-4-neon",
    contents: [
      {
        text: [
          "Extract every quantitative claim, monetary line item, or bug symptom as strict JSON.",
          "Include an exact verbatim quote from the source for every claim so our server can verify grounding.",
          "Input:",
          rawInput.slice(0, 24000),
        ].join("\n\n"),
      },
    ],
    config: {
      thinkingConfig: { thinkingLevel: "high" },
      maxOutputTokens: 4096,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          claims: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                claimId: { type: Type.STRING },
                claimText: { type: Type.STRING },
                exactQuote: { type: Type.STRING },
                numericValue: { type: Type.NUMBER },
              },
              required: ["claimId", "claimText", "exactQuote"],
            },
          },
          verificationTaskPrompt: { type: Type.STRING },
        },
        required: ["claims", "verificationTaskPrompt"],
      },
    },
  });

  return {
    data: JSON.parse(res.text || "{}"),
    latencyMs: Date.now() - t0,
    usage: res.usageMetadata,
  };
}

/**
 * Step 3 (Managed Agent Remote Sandbox): Deterministic execution in isolated Linux container.
 * SECURITY BOUNDARY: Never pass GEMINI_API_KEY or external secrets into the sandbox input!
 */
export async function runManagedSandboxVerification(
  extractedJson: unknown,
  taskPrompt: string,
  options: { background?: boolean; timeoutMs?: number } = {}
) {
  const t0 = Date.now();
  const sandboxPrompt = [
    "You are running inside an isolated Linux sandbox.",
    "Write and execute a Python script to deterministically verify every calculation/rule in the JSON below.",
    "Do NOT guess math in prose—compute it in Python and print a strict JSON object with keys:",
    "`deterministicChecks` (array of {checkId, description, passed, expected, actual, evidence}),",
    "`contradictions` (array of {id, severity, sourceA, sourceB, explanation, dollarImpact}),",
    "and `draftActionBody` (concise human-reviewable output such as counter-offer or patch summary).",
    "",
    `Task: ${taskPrompt}`,
    "",
    `Extracted Data:\n${JSON.stringify(extractedJson, null, 2)}`,
  ].join("\n");

  let interaction: any = await agentsAi.interactions.create({
    agent: "antigravity-preview-09-2026",
    input: sandboxPrompt,
    environment: "remote",
    ...(options.background ? { background: true } : {}),
  });

  // Poll cleanly when background=true (prevents proxy/client HTTP timeouts on >20s jobs)
  if (options.background) {
    const deadline = Date.now() + (options.timeoutMs ?? 60_000);
    while (
      interaction.status &&
      !["completed", "failed", "cancelled"].includes(interaction.status)
    ) {
      if (Date.now() > deadline) {
        throw new Error("Managed Agent sandbox timed out after 60s");
      }
      await new Promise((r) => setTimeout(r, 2000));
      interaction = await agentsAi.interactions.get(interaction.id);
    }
  }

  return {
    interactionId: interaction.id as string,
    environmentId: interaction.environment_id as string,
    outputText: (interaction.output_text ?? "") as string,
    latencyMs: Date.now() - t0,
  };
}

/**
 * Optional Step 3b: Stateful follow-up inside the EXACT same remote sandbox
 */
export async function followUpInSameSandbox(
  previousInteractionId: string,
  environmentId: string,
  instruction: string
) {
  return agentsAi.interactions.create({
    agent: "antigravity-preview-09-2026",
    input: instruction,
    previous_interaction_id: previousInteractionId,
    environment: environmentId,
  });
}

/**
 * Deterministic server-side source grounding check (catches fabricated quotes immediately)
 */
export function verifyDocumentGrounding(
  rawSourceText: string,
  claims: Array<{ claimId: string; claimText: string; exactQuote: string }>
): GroundingAnchor[] {
  const normalizedSource = rawSourceText.replace(/\s+/g, " ").toLowerCase();
  return claims.map((c) => {
    const normalizedQuote = c.exactQuote.replace(/\s+/g, " ").trim().toLowerCase();
    const verifiedInSource =
      normalizedQuote.length >= 6 && normalizedSource.includes(normalizedQuote);
    return {
      claimId: c.claimId,
      claimText: c.claimText,
      sourceType: "doc_substring",
      exactQuote: c.exactQuote,
      verifiedInSource,
    };
  });
}

/**
 * Human Approval Gate: store pending draft and require explicit POST /api/actions/:id/approve
 */
export function registerApprovalDraft(trace: VerificationTrace) {
  pendingDrafts.set(trace.approvalGate.draftActionId, trace);
  return trace;
}

export function approveDraftAction(draftActionId: string) {
  const trace = pendingDrafts.get(draftActionId);
  if (!trace) return null;
  if (trace.approvalGate.status !== "pending_human_approval") return trace;

  trace.approvalGate.status = "approved";
  trace.approvalGate.approvedAt = new Date().toISOString();
  // Execute side effect here (using server-side secrets ONLY, never from sandbox)
  return trace;
}

export function extractJsonFromText(text: string): any {
  const fenced = text.match(/```json\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return JSON.parse(candidate);
}

export function newId(prefix: string) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}
```

### 1.4 Stack A Backend — Python Alternative (`google-genai`, FastAPI)

```bash
pip install -U google-genai fastapi uvicorn pydantic
```

```python
# server/stack_a.py
import os
import time
from google import genai
from google.genai import types

# Standard client (planner/executor)
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

# v1beta client REQUIRED for Managed Agents / Interactions API
agents_client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"],
    http_options={"api_version": "v1beta"},
)

def plan_with_neon(raw_text: str) -> str:
    resp = client.models.generate_content(
        model="gemini-4-neon",
        contents=f"Extract claims and numeric line items with verbatim quotes:\n\n{raw_text[:24000]}",
        config=types.GenerateContentConfig(
            thinking_config=types.ThinkingConfig(thinking_level="high"),
            max_output_tokens=4096,
            response_mime_type="application/json",
        ),
    )
    return resp.text

def verify_in_remote_sandbox(extracted_json: str, background: bool = False):
    """
    Runs deterministic Python checks in an isolated Google-hosted Linux container.
    Never pass API keys or credentials inside `input`.
    """
    interaction = agents_client.interactions.create(
        agent="antigravity-preview-09-2026",
        input=(
            "Write and execute Python code to verify every calculation, GST total, "
            "or test condition in the JSON below. Return strict JSON with "
            "`deterministicChecks`, `contradictions`, and `draftActionBody`.\n\n"
            f"{extracted_json}"
        ),
        environment="remote",
        background=background,
    )

    if background:
        deadline = time.time() + 60
        while getattr(interaction, "status", "completed") not in ("completed", "failed", "cancelled"):
            if time.time() > deadline:
                raise TimeoutError("Managed Agent sandbox timed out")
            time.sleep(2)
            interaction = agents_client.interactions.get(interaction.id)

    return {
        "interaction_id": interaction.id,
        "environment_id": interaction.environment_id,
        "output_text": interaction.output_text,
    }

def follow_up_same_sandbox(interaction_id: str, environment_id: str, prompt: str):
    return agents_client.interactions.create(
        agent="antigravity-preview-09-2026",
        input=prompt,
        previous_interaction_id=interaction_id,
        environment=environment_id,
    )
```

---

## 2. Stack B — Gemini Audio / Live API + Gemini 4

### Architecture Flow

```mermaid
flowchart LR
    subgraph Browser["Browser (Zero API Keys)"]
        Mic["Mic (AudioWorklet 16kHz PCM16)<br/>OR 1-Click Sample Audio"]
        Player["HTML5 Audio + WebAudio 24kHz Player<br/>Clickable [MM:SS] Segment Replay"]
    end

    subgraph CloudRun["Cloud Run (asia-southeast1)<br/>--timeout=300 --session-affinity"]
        BatchAPI["POST /api/audio-ground<br/>Native Audio + Cross-Modal Check"]
        WSProxy["WS /ws/live<br/>Authenticated Proxy + 180s TTL Guard"]
    end

    subgraph GoogleAI["Gemini 4 APIs"]
        G4Audio["gemini-4-neon / gemini-4-hydrogen<br/>Native Audio Timestamp Grounding"]
        G4Live["gemini-4-live<br/>~0.39s Bidirectional Voice + Tool Calls"]
    end

    Mic -- "Upload audio/webm|mp3|wav" --> BatchAPI --> G4Audio --> Player
    Mic <-- "WS binary/JSON frames" --> WSProxy <-- "Server-side GEMINI_API_KEY" --> G4Live
```

### 2.1 Pillar 1 — Native Audio Timestamp Grounding (No Separate STT)

Pass raw `audio/webm`, `audio/mp3`, `audio/wav`, `audio/m4a`, or `audio/ogg` directly to Gemini 4 and enforce strict `[MM:SS]` timestamp bounds server-side.

```ts
// server/audioGrounding.ts
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface GroundedAudioSegment {
  id: string;
  speaker: string;
  originalQuote: string;
  englishTranslation: string;
  startSec: number;
  endSec: number;
  timestampLabel: string;     // "[00:12 - 00:16]"
  acousticCue: string;        // e.g. "hesitation", "urgent tone", "background clinic noise"
  confidence: number;         // 0..1
  contradictionFlag?: string; // populated if cross-modal image/doc check disagrees
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export async function analyzeAudioWithTimestamps(params: {
  audioBuffer: Buffer;
  audioMimeType: string;      // e.g. "audio/mp3" | "audio/webm" | "audio/wav"
  durationSec?: number;       // optional client-reported duration for bounds check
  companionImage?: { buffer: Buffer; mimeType: string }; // optional pill bottle / doc for cross-modal check
}) {
  const t0 = Date.now();
  const parts: any[] = [
    {
      inlineData: {
        mimeType: params.audioMimeType,
        data: params.audioBuffer.toString("base64"),
      },
    },
  ];

  if (params.companionImage) {
    parts.push({
      inlineData: {
        mimeType: params.companionImage.mimeType,
        data: params.companionImage.buffer.toString("base64"),
      },
    });
  }

  parts.push({
    text: [
      "Listen natively to the full audio clip (may contain Singlish, Hokkien, Mandarin, Malay, Tamil, or English).",
      "Extract every actionable instruction, order item, or claim with exact startSec and endSec timestamps in seconds (decimals allowed).",
      "Also note acoustic cues (hesitation, urgency, background noise, speaker switch).",
      params.companionImage
        ? "CROSS-MODAL CHECK: Compare every spoken dosage/number/item against the attached image. If they disagree, populate `contradictionFlag` with the exact mismatch."
        : "",
    ].join("\n"),
  });

  // Use gemini-4-neon (high thinking) when cross-modal checking; hydrogen for ultra-fast single-modal intake
  const model = params.companionImage ? "gemini-4-neon" : "gemini-4-hydrogen";
  const thinkingLevel = params.companionImage ? "high" : "medium";

  const res = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      thinkingConfig: { thinkingLevel },
      maxOutputTokens: 4096,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallSummary: { type: Type.STRING },
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                speaker: { type: Type.STRING },
                originalQuote: { type: Type.STRING },
                englishTranslation: { type: Type.STRING },
                startSec: { type: Type.NUMBER },
                endSec: { type: Type.NUMBER },
                acousticCue: { type: Type.STRING },
                confidence: { type: Type.NUMBER },
                contradictionFlag: { type: Type.STRING },
              },
              required: [
                "id",
                "speaker",
                "originalQuote",
                "englishTranslation",
                "startSec",
                "endSec",
                "acousticCue",
                "confidence",
              ],
            },
          },
        },
        required: ["overallSummary", "segments"],
      },
    },
  });

  const parsed = JSON.parse(res.text || '{"overallSummary":"","segments":[]}');
  const maxDur = params.durationSec ?? 3600;

  // Deterministic timestamp sanitization so clicking any card ALWAYS plays a valid slice
  const segments: GroundedAudioSegment[] = (parsed.segments || []).map((s: any, idx: number) => {
    const startSec = Math.max(0, Math.min(Number(s.startSec) || 0, maxDur));
    const rawEnd = Number(s.endSec) || startSec + 3;
    const endSec = Math.max(startSec + 0.5, Math.min(rawEnd, maxDur));
    return {
      ...s,
      id: s.id || `seg_${idx + 1}`,
      startSec,
      endSec,
      timestampLabel: `[${formatMMSS(startSec)} – ${formatMMSS(endSec)}]`,
    };
  });

  return {
    model,
    thinkingLevel,
    latencyMs: Date.now() - t0,
    overallSummary: parsed.overallSummary as string,
    segments,
  };
}
```

### 2.2 Clickable `[MM:SS]` Audio Replay Hook (React / TypeScript)

This delivers *The Heirloom* signature wow moment: clicking any extracted instruction/order card seeks the original audio to `startSec` and auto-pauses at `endSec`.

```tsx
// client/src/hooks/useGroundedAudioReplay.ts
import { useEffect, useRef, useState } from "react";

export function useGroundedAudioReplay() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopAtRef = useRef<number | null>(null);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTimeUpdate = () => {
      if (stopAtRef.current !== null && el.currentTime >= stopAtRef.current) {
        el.pause();
        stopAtRef.current = null;
        setActiveSegmentId(null);
      }
    };

    const onEnded = () => {
      stopAtRef.current = null;
      setActiveSegmentId(null);
    };

    el.addEventListener("timeupdate", onTimeUpdate);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.removeEventListener("ended", onEnded);
    };
  }, []);

  const playSegment = (segmentId: string, startSec: number, endSec: number) => {
    const el = audioRef.current;
    if (!el) return;
    stopAtRef.current = endSec;
    setActiveSegmentId(segmentId);
    el.currentTime = Math.max(0, startSec);
    void el.play();
  };

  const stopPlayback = () => {
    const el = audioRef.current;
    if (el) el.pause();
    stopAtRef.current = null;
    setActiveSegmentId(null);
  };

  return { audioRef, activeSegmentId, playSegment, stopPlayback };
}
```

### 2.3 Pillar 2 — `gemini-4-live` WebSocket Proxy on Cloud Run (Zero Client Key Exposure)

- **Key security rule:** Browser connects to `wss://<your-app>.asia-southeast1.run.app/ws/live`. Cloud Run opens the upstream `gemini-4-live` session using `process.env.GEMINI_API_KEY`. The browser never receives the API key.
- **Cloud Run flags required:** `--timeout=300` (or `600`) AND `--session-affinity`.
- **Quota safety:** Hard `180s` session TTL, `45s` idle disconnect, and `MAX_CONCURRENT_LIVE_SESSIONS = 10`.

```bash
npm install ws
npm install -D @types/ws
```

```ts
// server/liveProxy.ts
import type http from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, Type } from "@google/genai";

const MAX_CONCURRENT_LIVE_SESSIONS = 10;
const MAX_SESSION_MS = 180_000; // 3 min hard cap to protect $50 budget
const IDLE_TIMEOUT_MS = 45_000; // close forgotten tabs automatically

let activeLiveSessions = 0;

export function attachLiveWebSocketProxy(server: http.Server) {
  const wss = new WebSocketServer({ server, path: "/ws/live" });
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  wss.on("connection", async (clientWs: WebSocket) => {
    if (activeLiveSessions >= MAX_CONCURRENT_LIVE_SESSIONS) {
      clientWs.send(JSON.stringify({ type: "error", message: "Live voice capacity reached; retry shortly." }));
      clientWs.close(1013, "Try again later");
      return;
    }

    activeLiveSessions++;
    let liveSession: any = null;
    let closed = false;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      activeLiveSessions = Math.max(0, activeLiveSessions - 1);
      clearTimeout(hardCapTimer);
      clearTimeout(idleTimer);
      try { liveSession?.close(); } catch {}
      if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
    };

    const hardCapTimer = setTimeout(() => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "status", message: "Session limit (3m) reached." }));
      }
      cleanup();
    }, MAX_SESSION_MS);

    let idleTimer = setTimeout(cleanup, IDLE_TIMEOUT_MS);
    const touchIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(cleanup, IDLE_TIMEOUT_MS);
    };

    try {
      liveSession = await ai.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: {
            parts: [
              {
                text: "You are a concise, helpful Singapore voice assistant. Understand Singlish, Mandarin, Hokkien, Malay, and English. Call `emit_ui_card` whenever you identify a structured item, warning, or order update.",
              },
            ],
          },
          tools: [
            {
              functionDeclarations: [
                {
                  name: "emit_ui_card",
                  description: "Push a live structured update card to the user's screen while speaking.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING },
                      severity: { type: Type.STRING, enum: ["info", "warning", "danger"] },
                    },
                    required: ["title", "detail", "severity"],
                  },
                },
              ],
            },
          ],
        },
        callbacks: {
          onopen: () => {
            clientWs.send(JSON.stringify({ type: "ready" }));
          },
          onmessage: (msg: any) => {
            touchIdle();
            if (clientWs.readyState !== WebSocket.OPEN) return;

            // 1. Barge-in / Interruption signal -> browser flushes queued audio immediately
            if (msg.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ type: "interrupted" }));
            }

            // 2. Native 24kHz PCM audio output chunks
            const parts = msg.serverContent?.modelTurn?.parts ?? [];
            for (const p of parts) {
              if (p.inlineData?.data) {
                clientWs.send(
                  JSON.stringify({
                    type: "audio",
                    mimeType: p.inlineData.mimeType || "audio/pcm;rate=24000",
                    data: p.inlineData.data, // base64 PCM16 24kHz
                  })
                );
              }
              if (p.text) {
                clientWs.send(JSON.stringify({ type: "transcript", text: p.text }));
              }
            }

            // 3. Parallel live tool calls -> update UI state in real time + ack to Gemini
            const calls = msg.toolCall?.functionCalls ?? [];
            if (calls.length > 0) {
              const responses = calls.map((call: any) => {
                clientWs.send(
                  JSON.stringify({
                    type: "tool_event",
                    name: call.name,
                    args: call.args,
                  })
                );
                return {
                  id: call.id,
                  name: call.name,
                  response: { status: "rendered_in_ui" },
                };
              });
              liveSession.sendToolResponse({ functionResponses: responses });
            }
          },
          onerror: (err: any) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "error", message: String(err?.message || err) }));
            }
            cleanup();
          },
          onclose: () => cleanup(),
        },
      });
    } catch (err: any) {
      clientWs.send(JSON.stringify({ type: "error", message: err?.message || "Failed to start Live API" }));
      cleanup();
      return;
    }

    // Forward browser mic PCM16 (16kHz) or text prompts upstream
    clientWs.on("message", (raw) => {
      touchIdle();
      if (!liveSession) return;
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === "audio" && typeof msg.data === "string") {
          liveSession.sendRealtimeInput({
            audio: { data: msg.data, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "text" && typeof msg.text === "string") {
          liveSession.sendClientContent({
            turns: [{ role: "user", parts: [{ text: msg.text }] }],
            turnComplete: true,
          });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on("close", cleanup);
    clientWs.on("error", cleanup);
  });
}
```

### 2.4 Browser Live Audio Client (16kHz Capture + 24kHz Playback + Barge-In Flush)

```ts
// client/src/lib/liveAudioClient.ts
export class LiveAudioClient {
  private ws: WebSocket | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private nextPlayTime = 0;
  private activeSources: AudioBufferSourceNode[] = [];

  async start(handlers: {
    onReady?: () => void;
    onToolEvent?: (name: string, args: any) => void;
    onTranscript?: (text: string) => void;
    onError?: (msg: string) => void;
  }) {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    this.ws = new WebSocket(`${proto}//${window.location.host}/ws/live`);

    this.outputCtx = new AudioContext({ sampleRate: 24000 });
    this.nextPlayTime = this.outputCtx.currentTime;

    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "ready") handlers.onReady?.();
      if (msg.type === "tool_event") handlers.onToolEvent?.(msg.name, msg.args);
      if (msg.type === "transcript") handlers.onTranscript?.(msg.text);
      if (msg.type === "error") handlers.onError?.(msg.message);
      if (msg.type === "interrupted") this.flushPlaybackQueue();
      if (msg.type === "audio") this.enqueuePcm24k(msg.data);
    };

    // Capture microphone at 16kHz PCM16
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true },
    });
    this.inputCtx = new AudioContext({ sampleRate: 16000 });

    const workletCode = `
      class PcmCaptureProcessor extends AudioWorkletProcessor {
        process(inputs) {
          const ch = inputs[0]?.[0];
          if (!ch) return true;
          const pcm16 = new Int16Array(ch.length);
          for (let i = 0; i < ch.length; i++) {
            const s = Math.max(-1, Math.min(1, ch[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
          this.port.postMessage(pcm16.buffer, [pcm16.buffer]);
          return true;
        }
      }
      registerProcessor("pcm-capture", PcmCaptureProcessor);
    `;
    const blobUrl = URL.createObjectURL(new Blob([workletCode], { type: "application/javascript" }));
    await this.inputCtx.audioWorklet.addModule(blobUrl);
    URL.revokeObjectURL(blobUrl);

    const src = this.inputCtx.createMediaStreamSource(this.stream);
    const node = new AudioWorkletNode(this.inputCtx, "pcm-capture");
    node.port.onmessage = (e) => {
      if (this.ws?.readyState !== WebSocket.OPEN) return;
      const bytes = new Uint8Array(e.data);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      this.ws.send(JSON.stringify({ type: "audio", data: btoa(bin) }));
    };
    src.connect(node);
  }

  private enqueuePcm24k(base64Pcm: string) {
    if (!this.outputCtx) return;
    const bin = atob(base64Pcm);
    const view = new DataView(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) view.setUint8(i, bin.charCodeAt(i));

    const numSamples = bin.length / 2;
    const buffer = this.outputCtx.createBuffer(1, numSamples, 24000);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < numSamples; i++) {
      channel[i] = view.getInt16(i * 2, true) / 32768;
    }

    const src = this.outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.outputCtx.destination);
    const startAt = Math.max(this.outputCtx.currentTime, this.nextPlayTime);
    src.start(startAt);
    this.nextPlayTime = startAt + buffer.duration;
    this.activeSources.push(src);
    src.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== src);
    };
  }

  private flushPlaybackQueue() {
    for (const s of this.activeSources) {
      try { s.stop(); } catch {}
    }
    this.activeSources = [];
    if (this.outputCtx) this.nextPlayTime = this.outputCtx.currentTime;
  }

  stop() {
    this.flushPlaybackQueue();
    this.ws?.close();
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.inputCtx?.close();
    void this.outputCtx?.close();
  }
}
```

> **Hackathon Safety Rule for Audio Demos:** Always bundle **2 static sample audio clips** in `public/samples/` (e.g., `sample-primary.mp3` + `sample-adversarial.mp3` for noisy/legit contrast) wired to **1-Click Sample Demo** buttons. Judges in Incognito or noisy rooms must get the full `[MM:SS]` wow moment without granting microphone permissions.

---

## 3. Production-Sane Cloud Run Server (`server/index.ts`)

Combines Express HTTP, `/healthz`, rate limiting, static SPA serving, and optional Stack B WebSocket proxy on one port (`0.0.0.0:${PORT || 8080}`).

```ts
// server/index.ts
import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express from "express";
import { attachLiveWebSocketProxy } from "./liveProxy";

const app = express();
const PORT = Number(process.env.PORT || 8080);
const STARTED_AT = Date.now();

app.set("trust proxy", true);
app.use(express.json({ limit: "15mb" }));

// --- Simple per-IP rate limiter to protect $50 budget during public judging ---
const ipBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMinute: number): express.RequestHandler {
  return (req, res, next) => {
    const ip = req.ip || "unknown";
    const now = Date.now();
    const bucket = ipBuckets.get(ip);
    if (!bucket || now > bucket.resetAt) {
      ipBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    if (bucket.count >= maxPerMinute) {
      return res.status(429).json({ error: "Rate limit exceeded. Please wait a minute." });
    }
    bucket.count++;
    next();
  };
}

// --- Mandatory Cloud Run health check (Divya Gehlot checklist) ---
app.get("/healthz", (_req, res) => {
  res.status(200).json({
    status: "ok",
    region: process.env.CLOUD_RUN_REGION || "asia-southeast1",
    uptimeSec: Math.floor((Date.now() - STARTED_AT) / 1000),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Mount API routes with rate limit
app.use("/api", rateLimit(20));
// app.post("/api/analyze", ...);
// app.post("/api/audio-ground", ...);
// app.post("/api/actions/:id/approve", ...);

// Serve built Vite frontend (single-container deploy)
const distDir = path.resolve(process.cwd(), "client/dist");
app.use(express.static(distDir));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/ws")) return next();
  res.sendFile(path.join(distDir, "index.html"));
});

const server = http.createServer(app);
attachLiveWebSocketProxy(server); // Safe to leave attached; only activates on /ws/live

// MUST bind 0.0.0.0 on Cloud Run (never localhost)
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
```

---

## 4. Multi-Stage `Dockerfile` & `.dockerignore`

### `Dockerfile` (Node 22 + Vite React Single-Container)

```dockerfile
# --- Stage 1: Build Vite frontend ---
FROM node:22-slim AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# --- Stage 2: Build TypeScript server ---
FROM node:22-slim AS server-build
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci
COPY server/ ./server/
COPY shared/ ./shared/
RUN npx tsc

# --- Stage 3: Lean production runtime ---
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=server-build /app/dist ./dist
COPY --from=client-build /app/client/dist ./client/dist

# Non-root user for production hygiene
USER node
EXPOSE 8080
CMD ["node", "dist/server/index.js"]
```

### Python FastAPI Variant (`Dockerfile.python`)

```dockerfile
FROM node:22-slim AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM python:3.12-slim AS runtime
WORKDIR /app
ENV PYTHONUNBUFFERED=1
ENV PORT=8080

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY server/ ./server/
COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 8080
CMD ["sh", "-c", "uvicorn server.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
```

### `.dockerignore`

```text
node_modules
client/node_modules
.git
.env
.env.*
!.env.example
dist
client/dist
*.log
```

---

## 5. Cloud Run (`asia-southeast1`) Deploy & Secret Manager Checklist

### 5.1 One-Time Project Setup (10:35–10:45 AM After Claiming `$50` Credits)

```powershell
# 1. Authenticate & set project + Singapore region
gcloud auth login
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud config set run/region asia-southeast1

# 2. Enable required APIs (takes ~20s once)
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com

# 3. Store GEMINI_API_KEY in Secret Manager (PowerShell-safe, no newline)
[System.IO.File]::WriteAllText("$env:TEMP\gemini.key", "PASTE_YOUR_KEY_HERE")
gcloud secrets create gemini-api-key --replication-policy="automatic" --data-file="$env:TEMP\gemini.key"
Remove-Item "$env:TEMP\gemini.key"

# 4. Grant default Cloud Run compute service account access to the secret
$PROJECT_NUMBER = gcloud projects describe $(gcloud config get-value project) --format="value(projectNumber)"
gcloud secrets add-iam-policy-binding gemini-api-key `
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" `
  --role="roles/secretmanager.secretAccessor"
```

### 5.2 Deploy Command (Early Smoke Deploy at 12:00 PM & Judging Deploy at 3:15 PM)

```powershell
gcloud run deploy justbuildlah-app `
  --source . `
  --region asia-southeast1 `
  --allow-unauthenticated `
  --min-instances 1 `
  --max-instances 5 `
  --concurrency 40 `
  --cpu 1 `
  --memory 1Gi `
  --timeout 300 `
  --session-affinity `
  --set-env-vars "NODE_ENV=production,CLOUD_RUN_REGION=asia-southeast1" `
  --set-secrets "GEMINI_API_KEY=gemini-api-key:latest"
```

> **Fast dev iteration fallback (before Secret Manager is wired):** Replace `--set-secrets ...` with `--set-env-vars "NODE_ENV=production,GEMINI_API_KEY=$env:GEMINI_API_KEY"` — never put the key in `Dockerfile`, `.env` committed to git, or `VITE_*` frontend variables.

### 5.3 Post-Judging Cost Cleanup (After 6:00 PM SGT)

```powershell
# Drop min-instances back to 0 so your $50 credits don't drain overnight
gcloud run services update justbuildlah-app --region asia-southeast1 --min-instances 0
```

### 5.4 Environment Variables & `.env.example`

Commit `.env.example` (never `.env`):

```dotenv
# Copy to .env for local dev only. NEVER commit .env or expose GEMINI_API_KEY in client code.
GEMINI_API_KEY=your_gemini_api_key_here
PORT=8080
NODE_ENV=development
CLOUD_RUN_REGION=asia-southeast1
```

---

## 6. `$50` Credit Budget & Quota Guardrails

| Cost Driver | Expected Spend Today | Hard Guardrail to Implement |
| :--- | :--- | :--- |
| Cloud Run (`--min-instances 1`, 1 vCPU, 1 GiB, 5 hours) | **~$0.40 total** | Keep `--min-instances 1` during 3:00–6:00 PM judging; reset to `0` at 6:00 PM. Cap `--max-instances 5`. |
| `gemini-4-hydrogen` (`~$1.50/$7.50` per 1M tokens) | **<$2** | Default model for all rapid UI turns, intake classification, and single-modal audio. Cap `maxOutputTokens: 1024`. |
| `gemini-4-neon` (`~$3/$15` per 1M; `$0.15` cached) | **<$5** | Use ONLY for core multimodal cross-check / planning (`thinking: high`). Cap `maxOutputTokens: 4096`. |
| Managed Agents (`antigravity-preview-09-2026`, `remote`) | **<$5** | Trigger ONCE per analysis (reuse `environment_id` + `previous_interaction_id` for follow-ups instead of spinning up fresh containers). |
| `gemini-4-live` WebSocket streams | **Risk if left open** | Enforce `180s` hard TTL + `45s` idle auto-close + `MAX_CONCURRENT_LIVE_SESSIONS = 10` in `liveProxy.ts`. |
| Public judging abuse / reload spam | **Risk without cap** | Enforce per-IP rate limit (`20 req/min`), max upload size (`15 MB` / `<= 120s` audio), and never auto-fire paid Gemini calls on page load (trigger only on user click!). |

---

## 7. Pre-Submission Production & Judging Checklist (Run at 3:20 PM SGT)

- [ ] **Health check live:** `curl https://<your-app>.asia-southeast1.run.app/healthz` returns `200 OK` with `geminiConfigured: true`.
- [ ] **Zero-friction Incognito test:** Open live Cloud Run URL in Incognito → click **1-Click Sample Demo** → full verified output renders in `<20s` with zero login, zero API-key prompt, and zero console errors.
- [ ] **Adversarial / edge-case sample ready:** Second sample button demonstrates handling of noisy/clean/contrasting input without hallucinating or false-alarming.
- [ ] **Visible Gemini attribution:** UI displays live pipeline strip (`Stage → Model/Service → Latency`) + expandable **Verification Trace ("How We Checked It")** panel + **Human Approval Gate** preview.
- [ ] **Secret hygiene verified:** Run `git log -p | Select-String "AIza"` (PowerShell) — zero matches; browser DevTools Network/Sources tab contains zero API keys.
- [ ] **Compliance files committed:** Public repo `https://github.com/meaookung144/gcp-justbuildlah` linked in app header/footer, root `LICENSE` (`MIT`), `.env.example`, and `README.md` mirroring the 4 official judging criteria.
- [ ] **Gavel submission locked by 3:45 PM SGT** (15-minute buffer before 4:00 PM hard cutoff).
