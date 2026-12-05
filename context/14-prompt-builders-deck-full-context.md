# 14 · Full Context from Prompt Builders Official Slide Deck (63 Slides)

> **Source Deck:** https://docs.google.com/presentation/d/15S2e5EDwmvxk4KKRO8mzZ_z9yDOQ4vgf-xG9-8402jg/edit  
> **Track Room:** Everest (Prompt Builders) · Wi-Fi: `ALPHABET-GUEST`  
> **Extracted:** Complete 63 slides including speaker notes, image-only slides, and hyperlinks.

---

## 1. Keynote Core Thesis: Going Beyond Vibe Coding (`0 → 1` to `1 → 100`)
*From Saad Hamid's Opening Keynote (Slides 11–28) & Speaker Notes:*

- **Core Message:** Vibe coding gets anyone from `0 → 1` in 15 minutes—a prototype is now the **starting line**, not the finish line. The real differentiator is moving from `1 → 100`.
- **The 6 Stages Beyond Vibe Coding (Slide 24):**
  1. **Design & User Experience:** Not just a chat box that works in a demo—an intuitive interface a non-technical user (e.g., nurse, teacher, everyday user) can operate effortlessly.
  2. **Agentic Intelligence & Token Efficiency:** Move beyond single prompt-response so the app reasons, remembers context, calls tools, and uses tokens efficiently.
  3. **Deploy & Secure at Scale (#1 Wall for Vibe Coders):** Get off `localhost`, protect API keys, lock down auth/DB rules, and deploy live on **Cloud Run** (under `$5` with scale-to-zero).
  4. **Anti-Hallucination & Verification:** Build explicit guardrails and verification checks so AI outputs are grounded and trustworthy.
  5. **Multi-Platform Reach & User Feedback:** Ship where real users are (web/mobile) and iterate on real usage.
  6. **Blueprints & Sustainable Value:** Start from verified architecture blueprints rather than ad-hoc prompting.
- **Google's 3-Step Full-Stack Vibe Coding Loop (Slide 28 Notes):**
  - **Think:** Define the core problem and intent.
  - **Build:** Use AI Studio or Antigravity to build the logic and UI.
  - **Publish:** Deploy immediately to Google Cloud (Cloud Run) for a shareable public URL.

---

## 2. Gemini 4 & Antigravity Technical Specs Highlighted in Deck (Slides 17–20, 25–26)

### Gemini 4 Neon — Fast Frontier Reasoning (Slide 18)
- **Benchmarks:** #3 overall (61 on Artificial Analysis Index), #1 Coding Agent (58.6), #2 Agent Arena steerability; crossed 100T cumulative API tokens (50% faster than prior models).
- **Capabilities:** 4 tunable thinking levels (`low`, `medium`, `high`, `xhigh`), **1M context & 1M decode**.
- **Pricing:** `$3` input / `$15` output per 1M tokens (`$0.15` cached) — 32% lower cost.
- **Role:** Ideal **Planner / Orchestrator** for complex reasoning and multi-file architecture.
- **Docs:** https://aistudio.google.com/docs/models/gemini-4-neon

### Gemini 4 Hydrogen — Everyday Coding & High-Throughput Agents (Slide 19)
- **Capabilities:** Sub-second rapid code/agent execution with tunable thinking depth (`low`, `medium`, `high`, `xhigh`) and **1M multimodal context window**.
- **Pricing:** Flat `$1.50` input / `$7.50` output per 1M tokens.
- **Role:** Ideal **Fast Executor** inside tight `$50` credit/token budgets.
- **Docs:** https://ai.google.dev/gemini-api/docs/models/gemini-4

### Antigravity & Official Google Skills Catalog (Slides 20, 25–26)
- **Antigravity Orchestrator:** Pairs frontier planners (Gemini 4 Carbon/Neon/Argon) with fast Gemini 4 Hydrogen execution to save quota.
- **Power Features:** `/swarm` (parallel workers in isolated Git worktrees + adversarial verifiers), Dynamic Python Workflows (`parallel()`, `pipeline()`), `/btw`, `/teamwork`, `/compact`.
- **Official Google Skills Pack (`github.com/google/skills` / `g.dev/ai/agentskills`):**
  - 149+ production skills & 80+ MCP tools across **6 official packs**:
    1. Android (Compose, Play, R8, profilers, testing)
    2. Flutter & Dart (Layouts, routing, localisation, tests)
    3. Firebase (Firestore pack & Firebase basics)
    4. AdMob (Banner, interstitial, rewarded, next-gen SDK)
    5. **Gemini & Genkit** (Gemini API, Live API, Genkit in JS, Dart, Python)
    6. **Cloud Run** (Deploy, alerts, and `gcloud` CLI for agents — ships under `$5` scale-to-zero)

---

## 3. Organizer Briefing & "What It Takes to Win" (Slides 29–37)

### Concrete Reference Projects Featured on Slides (Slides 30–31)
1. **The Heirloom** (https://github.com/PrakharNagpal/Heirloom)
   - Grandparent records a family story → Gemini converts it into a cook-along, branching story, or dialect lesson.
   - **Key Detail from Speaker Notes:** *"Its published demo uses a synthetic recording processed in advance... Tap a translated line to hear the matching clip from the original recording. Encourage builders to pick one concrete input and one experience they can show working."*
2. **ODYSSEY** (https://github.com/sherryyjiang/build-with-gemini-hackathon-recap/blob/main/data/submissions.json#L300-L305)
   - Hold an everyday object up to a webcam → Gemini identifies it, maps it to a character/object in *The Odyssey*, and lets you move the object to control the scene.
   - *"Try one object and one scene."*
3. **Sink Ships** (https://github.com/OrcAIPlay/sink-ships — *August Most Creative Gemini Hack Winner*)
   - Mystery in a fictional Singapore office where AI coworkers react in their own voices, each holding one clue.
   - *"One playable mystery is enough to show what the AI enables."*
4. **Debug from a Recording** (*NYC Builder Guide Video-Understanding Recipe, pp. 10–11*)
   - Feed Gemini a recording of a glitching web app → finds exact frame/timestamp where layout shifts or FPS drops, explains root cause, suggests patch, and replays **before-and-after**.

### Rules & Safety Nuances from Slide 32 Speaker Notes
- Solo or pairs; start from scratch today; Gemini 4 + any harnesses; deploy working build to **Cloud Run**.
- **Human-in-the-Loop Requirement:** *"If the app is about to send, publish, or change a record, give the user a chance to review and approve it."*
- **Sample/Synthetic Inputs Allowed:** *"Use public or permissioned inputs in your demo, or clearly label sample inputs."*
- **Open Source:** Fully open source under an approved OSI license; keep all API keys and private data out of the public repo.

### Judging & Video Playbook from Slides 33–37 Speaker Notes
- **4 Criteria Specified by Organizer Sherry:**
  1. **Use of Gemini and Google services:** Show *why* the Google tools matter and which exact part Gemini handles.
  2. **Technical merit:** Explain one hard part you got working and **how you checked it** (*"An example of technical merit is showing how you verify a result or handle an unexpected input."*).
  3. **Execution:** Run one complete working flow end-to-end on the deployed Cloud Run build (*"Polish can come through in execution."*).
  4. **Wow factor:** Show the single surprising or memorable moment and why it matters.
- **Demo Video Opening Formula (Slide 35):**
  - First **10 seconds**: Say *who it's for* + *what they get*, with the **input or result already on screen**.
  - Example model script from slide: *"The Heirloom helps kids learn a grandparent's stories across a language gap. Tap this line and hear it in the storyteller's own words."*
  - Then: show one workflow with a recognizable input → point out the Gemini step → show the **source / before-and-after / user verification check** → end on what the user can now do.
- **Incognito Pre-Submit Check (Slide 36 Notes):**
  - *"Check all three links in a private browser, especially the live Cloud Run build... Make sure the video, repo, and deployed link open without a request for access."*
- **Live Finals Pitch Tip (Slide 37 Notes):**
  - Strict **3-minute pitch + live demo** (prepare for possible 2-minute Q&A if called on). If competing as a pair, decide beforehand who narrates and who drives the mouse/keyboard.

---

## 4. Bonus Resources & Side Contest from Deck (Slides 8–10, 48, 53–63)
- **Zero to One Handbook v2.0 (4 Modules):** https://g.dev/ai/build (Copy link: https://goo.gle/itsvibecoding-copy)
- **Bonus Side Contest — `#GeminiPromptMaxxing` (Nov 1 – Dec 27):**
  - Craft prompt in AI Studio or Antigravity → record output & post on YouTube/social → submit at https://g.dev/ai/promptchallenge
- **4:00 PM – 5:00 PM Parallel Tracks (Slide 48):**
  - **Everest:** Managed Agents & AMA with Philipp Schmid (Google DeepMind)
  - **DevSpace:** Open Mic 3-Min Lightning Demos (**first 8 presenters each win a 3-month Google AI Pro subscription**; flag a mentor early!)
- **Gold Tier Recognition (Slide 54):** Top 30 standout demos & zero-to-one stories (15 Prompt Builders + 15 Technical Developers) receive 3-month AI Pro subscriptions.
- **Final Award Categories Confirmed on Slides 56–62:**
  1. 1st Place & Runner-Up — Prompt Builder (`$1,500` / `$1,000`)
  2. 1st Place & Runner-Up — Technical Developer (`$1,500` / `$1,000`)
  3. Best Use of Gemini 4 (`$500`)
  4. Best Use of Gemini Audio (`$500`)
  5. Best Use of Managed Agents (`$500`)
- **Survey for Cap Swag:** https://goo.gle/justbuildlah-survey
- **Event Photos:** https://goo.gle/justbuildlah-photo
