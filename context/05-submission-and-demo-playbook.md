# 05 · Submission, Cloud Run & Demo Playbook

---

## Submission Window & Links
- **Submission Window:** **3:30 PM – 4:00 PM SGT** (Target submitting by **3:45 PM SGT** to avoid 3:59 PM rush!)
- **Hard Cutoff:** **4:00 PM SGT sharp** (form auto-locks when `Date.now() >= submissionsCloseAt`)
- **Track Links (Make sure you use your registered track!):**
  - **Prompt Builders:** https://gavel-65labs.vercel.app/submit/x6k9hciyrcuazqv8zi3v05zkubrw1lgx
  - **Technical Developers:** https://gavel-65labs.vercel.app/submit/q1pt8ilcys0qcsrsvc154re8kaz4wqqm

> **WARNING — ONE-SHOT LOCK:**  
> Gavel **permanently locks** your submission the moment you click `"Submit project"` (`"You will not be able to edit this submission after sending."`). Triple-check every URL in an **Incognito / Private browser window** BEFORE clicking submit!

---

## Exact Gavel Submission Form Schema (Extracted from Portal)

| Field Label | Required? | Max Length | Strategic Guidance |
| :--- | :--- | :--- | :--- |
| **Team name** | **Yes** | 120 chars | Memorable project/team name (e.g., `KopiCheck — Live Hawker & Invoice Verifier`). |
| **Team captain** | **Yes** | 120 chars | Your full name. |
| **Contact email** | **Yes** | 254 chars | Email matching your event registration. |
| **Project link** | **Yes** (URL) | 500 chars | Put your **Live Cloud Run URL** (`https://...run.app`) here so Gavel's primary button opens your working app immediately—AND link your GitHub repo visibly in your app header/footer! |
| **Demo video link** | **Yes** (URL) | 500 chars | YouTube (Unlisted/Public), Loom, or Google Drive (`Anyone with the link can view`) URL. Must be **≤ 3 minutes**. |
| **Team members** | Optional | 800 chars | Partner's name (or leave blank if solo). |
| **Project description** | **Yes** | 5,000 chars | **Crucial!** Because there is only one `Project link` field, paste **BOTH** your Live Cloud Run URL and Public GitHub Repo URL on Lines 1–2 of `Project description`, followed by structured bullets mapping directly to the 4 judging criteria! |
| **Sponsor prize eligibility** | Optional | **Max 2** checkboxes | Select **at most 2** special awards (`Best use of Gemini 4`, `Best use of Gemini Audio`, `Best use of Managed Agents`). Form blocks >2 selections. |

---

## Copy-Paste Template for Gavel `Project description`

```markdown
🚀 LIVE CLOUD RUN APP: https://<your-service>.asia-southeast1.run.app
💻 PUBLIC GITHUB REPO: https://github.com/<your-org>/gcp-justbuildlah

### Who It's For & What They Get
[1–2 crisp sentences: target user, real everyday problem solved, and concrete outcome.]

### How to Test in 15 Seconds
1. Open the live Cloud Run link above and click "[Try Sample / Live Demo]".
2. [Step 2 action] -> Watch Gemini [core magic moment].

### 1. Use of Gemini & Google Services
- **Models & APIs:** [e.g., Gemini 4 Neon / Hydrogen / Live Audio API / Managed Agents Interactions API]
- **Cloud Architecture:** Deployed on Google Cloud Run (`asia-southeast1`) with [other GCP services].
- **Where Gemini Helps:** [Exact step Gemini performs that couldn't be done with static rules].

### 2. Technical Merit & Verification ("How We Checked It")
- **Hard Engineering Challenge:** [Specific hard problem solved, e.g., sub-second audio timestamp alignment / sandboxed verification / schema grounding].
- **Verification & Guardrails:** [How outputs are verified, grounded to source timestamps/citations, or gated by human approval before external actions].

### 3. Wow Factor
- [The single surprising, memorable interaction judges should watch for at 0:XX in the demo video].
```

---

## Cloud Run Deployment Checklist (`asia-southeast1`)

- [ ] **Region:** Deploy to `asia-southeast1` (Singapore) for lowest on-site latency during judging and live stage finals!
- [ ] **Public Access:** Ensure `--allow-unauthenticated` is set so judges don't hit a GCP IAM 403 page.
- [ ] **Prevent Cold Starts During Judging (3:30 – 6:00 PM):** Set `--min-instances=1` and `--max-instances=5` (prevents slow cold starts during pairwise judging while capping spend safely within `$50` credits).
- [ ] **WebSockets / Streaming Timeout:** If using Gemini Live Audio or SSE streaming, set `--timeout=300` (or `600`) and `--session-affinity` if stateful.
- [ ] **Secrets Hygiene:** Pass `GEMINI_API_KEY` via `--set-env-vars` or Secret Manager—**never** bake keys into client-side JS bundles or commit `.env` to GitHub!
- [ ] **GitHub Link in UI:** Add a small `"GitHub Repo"` link in your deployed app's navbar/footer, and put your live Cloud Run URL at the top of `README.md`.

---

## 3-Minute Demo Video Script Structure (Official Organizer Formula)

> **Official Tip:** *"Use the first 10 seconds to say who it is for and what they get, with the input or result on screen as you say it. Then show one workflow, point out the step Gemini handles, and end on what the user can now do."*

| Timestamp | Section | What's on Screen & Spoken |
| :--- | :--- | :--- |
| **0:00 – 0:10** | **The 10-Second Hook** | **No title slides or slow intros!** Show the live app/input/result immediately on screen while saying: *"[App Name] helps [specific person] do [concrete everyday outcome]. Watch what happens when I [action]."* |
| **0:10 – 1:15** | **One Complete Live Workflow** | Run one realistic, recognizable input from start to finish on the **live Cloud Run URL** (visible in browser bar). Deliver the **Wow moment** early! |
| **1:15 – 2:00** | **Where Gemini Helps + Technical Merit** | Point out the exact step Gemini 4 / Audio / Managed Agents handles, and show **how you verify/check the output** (e.g., source timestamp playback, sandbox verification, confidence/grounding check, or human-approval gate). |
| **2:00 – 2:35** | **Edge Case or Before/After Payoff** | Briefly show how it handles a tricky/unexpected input or show the before-and-after result. |
| **2:35 – 2:55** | **Closing Payoff** | End on what the user can now do every day because this exists. Keep total runtime **under 2:55** (hard cap 3:00). |

---

## Pre-Submit Incognito Verification (Run at 3:35 PM!)

Open a brand-new **Incognito / Private** browser window and verify all 3:
1. [ ] **Live Cloud Run URL** loads in <2 seconds, runs the sample workflow end-to-end with zero login/API-key prompts, and shows no errors.
2. [ ] **Public GitHub Repo URL** opens publicly (not 404/private), contains an `MIT` or `Apache-2.0` `LICENSE`, has a clear `README.md` with the Cloud Run link, and `git log -p` contains **zero** leaked API keys!
3. [ ] **Demo Video URL** plays immediately with audible voiceover, crisp 1080p screen capture, and total duration ≤ 3:00.
