# 07 · Gemini 4 APIs, Managed Agents, Audio & Cloud Run Reference

> Verified technical reference for building fast, staying inside the `$50` Google Cloud credit budget, and scoring high on **Use of Gemini & Google Services** and **Technical Merit**.

---

## 1. Gemini 4 Model Lineup & Budget Routing

All core Gemini 4 models support a **1M-token context window**, native multimodal inputs, built-in tools (Google Search grounding, code execution, computer use), and configurable **thinking levels** (`low`, `medium`, `high`, `xhigh`).

| Model ID | Best Role in Hackathon | Speed & Cost Profile | When to Use |
| :--- | :--- | :--- | :--- |
| `gemini-4-hydrogen` | Fast executor, UI-interactive loops, high-frequency extraction | Fastest, lowest cost (**includes free API tier**; ~$1.50/$7.50 per 1M tokens) | Default for live interactive calls, classification, quick summaries, and protecting `$50` quota |
| `gemini-4-neon` | Balanced frontier reasoning, coding/verification, dense docs | Fast frontier reasoning (~$3/$15 per 1M tokens, `$0.15` cached) | Planner, multimodal cross-checking, schema extraction, contradiction detection |
| `gemini-4-argon` | Rapid fact-pulling & everyday engineering | Low-overhead quick responses | Straightforward structured lookups where minimal thinking is needed |
| `gemini-4-carbon` | Flagship deep reasoning | Slowest, highest capability (paid API tier) | Complex multi-step synthesis or offline/async verification only |
| `gemini-4-live` | Real-time bidirectional voice + video + tool calls | **~0.39s initial audio latency** over WebSocket | Live voice assistant, hands-free workflows, simultaneous interpretation (`Gemini 4 Live Translate`, 70+ languages) |

### Quota-Safe Routing Rule (Critical for `$50` Credit Limit)
- Use **`gemini-4-hydrogen`** (`thinking: low/medium`) for every rapid interactive turn and UI preview.
- Escalate to **`gemini-4-neon`** (`thinking: high`) only for the core reasoning/verification step.
- Cache static instructions/context where possible and cap `max_output_tokens` on background loops.

---

## 2. Managed Agents & Interactions API (`Best Use of Managed Agents` — $500)

> **Finals Judge Alignment:** Finals Judge **Philipp Schmid** (Google DeepMind) leads developer guidance for the **Interactions API**, **Managed Agents**, and **Credentials API** security boundaries.

Key capabilities:
- **Unified Stateful Endpoint (`client.interactions.create`):** Server manages multi-turn state via `previous_interaction_id` instead of fragile client-side tool loops.
- **Managed Cloud Sandboxes (`environment="remote"`):** Provisions an isolated, ephemeral Google-hosted Linux container where the agent executes Python, Node.js, or Bash, manipulates files, and runs deterministic verification scripts.
- **Async Background Mode (`background=True`):** Runs longer multi-step agent jobs asynchronously without dropping HTTP connections.
- **Security Boundary:** Keep secrets/credentials outside the sandbox (Cloud Run env vars / Secret Manager / Credentials API proxy) and enforce a **Human Approval Gate** in the UI before any external send or mutation.

### Python Quickstart (`pip install -U google-genai`)
```python
from google import genai

# v1beta is required for Managed Agents / Interactions API
client = genai.Client(http_options={"api_version": "v1beta"})

interaction = client.interactions.create(
    agent="antigravity-preview-09-2026",
    input="Verify the invoice totals in Python, flag any GST math mismatch, and output a JSON audit report.",
    environment="remote",
)

print("Interaction ID:", interaction.id)
print("Environment ID:", interaction.environment_id)
print(interaction.output_text)

# Follow-up in the exact same remote sandbox
follow_up = client.interactions.create(
    agent="antigravity-preview-09-2026",
    input="Generate a clean counter-offer summary markdown file from the verified discrepancies.",
    previous_interaction_id=interaction.id,
    environment=interaction.environment_id,
)
print(follow_up.output_text)
```

### TypeScript / Node.js Quickstart (`npm install @google/genai`, Node 22+)
```ts
import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
});

const interaction = await client.interactions.create({
  agent: "antigravity-preview-09-2026",
  input: "Run deterministic verification on the extracted items and produce a verified JSON summary.",
  environment: "remote",
  // background: true, // Enable for async polling on longer tasks
});

console.log(interaction.id, interaction.environment_id, interaction.output_text);
```

---

## 3. Gemini 4 Audio & Live API (`Best Use of Gemini Audio` — $500)

Two high-scoring patterns (inspired by official showcase builds like *The Heirloom* and *Sink Ships*):

1. **Native Multimodal Audio Understanding + Timestamp Grounding**
   - Pass raw `audio/webm`, `audio/mp3`, `audio/wav`, `audio/m4a`, or `audio/ogg` directly to Gemini 4 (no separate Whisper STT pipeline needed).
   - Request structured JSON containing `{ quote, translation, start_sec, end_sec, speaker, confidence, acoustic_cue }`.
   - **Signature Wow Interaction:** Render every insight/line as a clickable card that seeks an HTML5 `<audio>` element to `start_sec` and pauses at `end_sec`, proving the insight directly against the original voice!
2. **Real-Time Bidirectional Voice (`gemini-4-live`)**
   - Raw audio + video frames + text over WebSocket (`16kHz` PCM input -> `24kHz` native audio output, as low as `0.39s` initial latency).
   - Supports **barge-in** (natural interruption), **affective dialog** (tone/emotion awareness), **parallel tool calling** (updating the UI live while talking), and **70+ language live interpretation**.
   - **Cloud Run Requirement for Live WebSockets:** Set `--timeout=300` (or `600`) and `--session-affinity` on Cloud Run, and proxy/mint ephemeral tokens on the server so `GEMINI_API_KEY` never touches the browser!

---

## 4. Technical Merit Blueprint ("How We Checked It")

Finals judges **Fahim Surani (Arize AI)**, **swyx**, **Philipp Schmid**, and **Divya Gehlot** reward observable verification over blind LLM output. Include **at least 2** of these in your UI and demo:

1. **Deterministic Sandbox Verification:** Never trust an LLM to do math, regex checks, or code correctness alone—run Python/tests inside a Managed Agent sandbox or backend verifier and show a `Verified ✓` badge with the exact check log.
2. **Source Grounding / Exact Evidence Anchor:** Link every extracted claim back to an exact `[MM:SS]` audio slice, video frame timestamp, or verbatim document substring check (flagging any ungrounded claim automatically).
3. **Cross-Modal Contradiction Check:** Compare two inputs (e.g., spoken audio vs photographed label, or screen recording vs DOM/code) and explicitly surface discrepancies.
4. **Adversarial / Messy Input Handling:** Show one quick demo or built-in test case with noisy/ambiguous/legitimate-vs-bad input so judges see it doesn't blindly hallucinate or false-alarm.
5. **Human Approval Gate:** Before sending any message, exporting/mutating an external record, or applying a patch, present a clean side-by-side preview requiring explicit user confirmation.

---

## 5. Fast Cloud Run Deployment Recipe (`asia-southeast1`)

> **Finals Judge Alignment:** Finals Judge **Divya Gehlot** delivered the official Cloud Run talk. Keep the deployment spotless!

```bash
# 1. Authenticate & target Singapore region
gcloud config set run/region asia-southeast1

# 2. Deploy directly from source (needs Dockerfile or Buildpacks)
# Keep min-instances=1 during 3:30 PM - 6:00 PM SGT judging window to eliminate cold starts!
gcloud run deploy justbuildlah-app \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --min-instances 1 \
  --max-instances 5 \
  --timeout 300 \
  --memory 1Gi \
  --set-env-vars "NODE_ENV=production" \
  --set-secrets "GEMINI_API_KEY=gemini-api-key:latest"
```

*(For rapid hackathon iteration before setting up Secret Manager, you can pass `--set-env-vars "GEMINI_API_KEY=$env:GEMINI_API_KEY"` directly from your local shell—**never** commit the key into git, `Dockerfile`, or client-side bundles!)*

### Mandatory Production-Sanity Checks Before 3:35 PM
- [ ] App listens on `process.env.PORT || 8080` (`0.0.0.0`, not `localhost`).
- [ ] `/healthz` endpoint returns HTTP `200 OK`.
- [ ] **1-Click Sample Demo** works immediately in an Incognito browser with zero sign-in or API-key prompt.
- [ ] Visible footer/header link to `https://github.com/meaookung144/gcp-justbuildlah`.
- [ ] Root `LICENSE` (`MIT`) and `.env.example` committed; `git log -p` verified clean of secrets.
