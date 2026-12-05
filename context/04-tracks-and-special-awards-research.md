# 04 · Tracks, Special Awards Technical Research & Past Winners

---

## Track Comparison

| Dimension | Track 01: Prompt Builders (Novice) | Track 02: Technical Developers (Builder) |
| :--- | :--- | :--- |
| **Room & Wi-Fi** | Everest / Himalaya (`ALPHABET-GUEST`) | Developer Space / Batur (`GOOGLE-GUEST`) |
| **Target Profile** | Creators, founders, domain experts, and first-time builders without traditional coding backgrounds. | Software engineers, data scientists, technical PMs, and developers with coding experience. |
| **What Judges Expect** | Sharp domain insight, creative everyday problem-solving, intuitive UX, and complete end-to-end execution on Cloud Run. | Deeper architectural integration, custom verification/grounding checks, multimodal/agentic sophistication, and resilient engineering on Cloud Run. |
| **Submit Link** | [Prompt Builders Gavel Form](https://gavel-65labs.vercel.app/submit/x6k9hciyrcuazqv8zi3v05zkubrw1lgx) | [Technical Developers Gavel Form](https://gavel-65labs.vercel.app/submit/q1pt8ilcys0qcsrsvc154re8kaz4wqqm) |

---

## Deep Dive: The 3 Special Awards (`$500 USD` Each)

> Remember: You can select **at most 2** special awards on the Gavel submission form. Combining **Gemini 4 + Gemini Audio** OR **Gemini 4 + Managed Agents** in one cohesive product is a high-leverage strategy!

### 1. Best Use of Gemini 4 (`$500 USD`)
- **Gemini 4 Model Family:**
  - `gemini-4-carbon`: Premier frontier reasoning model for complex architecture, deep multimodal synthesis, and hard verification tasks.
  - `gemini-4-neon`: Fast frontier reasoning & steerability (`low` / `medium` / `high` / `xhigh` configurable thinking levels, 1M context & 1M decode, `$3/$15` per 1M tokens, `$0.15` cached). Ideal planner/orchestrator.
  - `gemini-4-argon`: Balanced frontier reasoning across math, science, and structured verification with low token overhead.
  - `gemini-4-hydrogen`: High-throughput, sub-second everyday coding & agentic execution (`low` / `medium` / `high` / `xhigh` thinking depth, 1M multimodal context at flat `$1.50/$7.50` per 1M tokens). Ideal fast executor inside `$50` Cloud credit budgets.
- **Winning Architectural Patterns:**
  - **Planner–Executor Routing:** Use `gemini-4-neon` (or `carbon`) with `high` thinking for complex planning/verification, and `gemini-4-hydrogen` with `low`/`medium` thinking for fast interactive steps.
  - **Multimodal Cross-Grounding:** Combine video frames, audio timestamps, PDFs/images, and structured JSON output schemas in a single 1M-token context window.
  - **Dynamic Thinking Effort:** Explicitly tune thinking depth per step and expose verification confidence / reasoning trace in the UI.

### 2. Best Use of Gemini Audio (`$500 USD`)
- **Two Powerful Pillars:**
  1. **Native Multimodal Audio Understanding (Batch / Clip Ingestion):**
     - Supports `audio/wav`, `audio/mp3`, `audio/aac`, `audio/m4a`, `audio/flac`, `audio/ogg`, `audio/webm`, and PCM.
     - **Capabilities beyond plain STT:** Speaker diarization, **precise timestamp grounding** (mapping extracted insights/translations back to exact `[MM:SS]` slices of the original audio!), dialect/multilingual translation, tone/emotion/hesitation detection, and non-speech acoustic event recognition.
  2. **Real-Time Bidirectional Voice (Gemini Live API):**
     - Low-latency WebSocket streaming (`16kHz` PCM input → `24kHz` HD native audio output).
     - **Affective Dialog:** Adapts vocal tone and style to the user's emotional inflection.
     - **Barge-In & Proactive Audio:** Natural mid-sentence interruption handling and smart context awareness (knowing when to speak vs listen).
     - **Live Tool Calling:** Triggering UI state updates, database actions, or visual overlays in real time while speaking.

### 3. Best Use of Managed Agents (`$500 USD`)
- **Core Paradigm (championed by Finals Judge Philipp Schmid):**
  - **Gemini Interactions API:** Server-managed multi-turn reasoning, state management, and tool routing via a single high-level API instead of brittle client-side loops.
  - **Managed Cloud Sandboxes:** Ephemeral, isolated Linux containers in the cloud where the agent can safely execute Python/Node/Bash scripts, manipulate files, inspect data, and verify outputs deterministically.
  - **Background & Triggered Execution:** `background=True` for asynchronous multi-step workflows, remote **MCP (Model Context Protocol)** tool servers, environment hooks (linting/auditing/human-approval gates), and cron/webhook triggers.
  - **Credential Security Boundary:** Keeping secrets *outside* the sandbox via proxy injection and enforcing human review before external side effects.

---

## Reference Builds Highlighted in Official Event Slides

The organizers explicitly showcased **4 exemplary projects** in the briefing slides—study what makes them shine:

1. **The Heirloom** ([GitHub](https://github.com/PrakharNagpal/Heirloom)) — *Audio + Timestamp Grounding + Everyday Emotional Utility*
   - **What it does:** A grandparent records a family story in dialect/another language. Gemini transforms it into an interactive cook-along, branching story, or dialect lesson.
   - **The Wow Moment:** Tap any translated English line in the UI and immediately hear the **exact matching audio slice** in the grandparent's original voice.
   - **Why Judges Loved It:** Deeply human problem, one crystal-clear workflow, unmistakable use of Gemini's multimodal audio timestamp grounding.

2. **ODYSSEY** — *Live Webcam Vision + Physical-to-Digital Interaction*
   - **What it does:** Hold any everyday physical object up to your webcam; Gemini identifies it, maps it to a character/artifact from *The Odyssey*, and lets you move the physical object to control the live scene.
   - **Why Judges Loved It:** Surprising physical-world interface, immediate visual demo impact in <10 seconds.

3. **Sink Ships** ([GitHub](https://github.com/OrcAIPlay/sink-ships)) — *Winner: Most Creative Gemini Hack*
   - **What it does:** An interactive mystery set in a fictional Singapore office. You interrogate AI coworkers—each reacts in their own distinct voice and holds only one piece of the puzzle—then piece together contradictions to solve the mystery.
   - **Why Judges Loved It:** Local Singapore flavor, multi-character state + voice personality, and one tight playable mystery loop.

4. **Debug UI From a Screen Recording** (*NYC Builder Guide Recipe*) — *Video Understanding + Verification*
   - **What it does:** Upload a screen recording of a web app that stutters, shifts layout, or drops frames. Gemini pinpoints the exact timestamp/frame where the UI breaks, diagnoses the root cause, proposes a code patch, and shows a **before-and-after replay**.
   - **Why Judges Loved It:** Solves a real everyday pain point, utilizes native video frame/timestamp understanding, and proves **technical merit** via visual before/after verification.
