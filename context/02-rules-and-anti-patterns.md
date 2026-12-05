# 02 · Hackathon Rules, Compliance & Ideas to Avoid

> **Theme Mandate:** *"Build something practical that solves a real problem in your daily life, work or community."*

---

## Mandatory Build & Eligibility Rules

1. **Start From Scratch Today**
   - All project code and implementation must be built from scratch during the buildathon on **Saturday, 5 December 2026**.
   - Keep clean Git commit history starting today to clearly demonstrate event-day work.

2. **Built With Gemini**
   - Gemini must play a clear, meaningful role in the core workflow (not cosmetic flavor text).
   - You may use Google Antigravity, Google AI Studio, Gemini API, Interactions API / Managed Agents, Live API, or any coding harness—Antigravity is optional, **Gemini + Cloud Run are mandatory**.

3. **Solo or Pair Only**
   - Maximum 2 builders per project (1 solo builder or a pair of 2).
   - Compete in the track selected at sign-up (**Prompt Builders** or **Technical Developers**).

4. **Mandatory Deployment on Google Cloud Run**
   - Final projects **must be deployed and running live on Google Cloud Run** (`*.run.app`).
   - Localhost-only demos or static mockups that do not run live on Cloud Run do not meet submission requirements.

5. **Open Source With an Approved License**
   - Publish the complete source code behind your demo in a **public GitHub repository**.
   - Include an approved OSI open-source `LICENSE` file in the root of the repo (e.g., `MIT` or `Apache-2.0`).

6. **Protect Private Data & Credentials (Disqualification Risk)**
   - **NEVER commit API keys, `.env` files, GCP service account JSONs, or private user data** to the public GitHub repository.
   - Inject secrets via Cloud Run environment variables / Secret Manager at runtime, and provide a `.env.example` template in GitHub.

7. **Respect Rights, Policies & Human-in-the-Loop Safety**
   - Only use code, datasets, media, and assets you have the legal right to use.
   - Follow laws, ethical guidelines, and platform policies (violations risk immediate disqualification).
   - **Human Approval Pattern (from official rule notes):** *If your app is about to send a message, publish content, or mutate an external record, give the user a clear step to review and approve the action first.*
   - **Demo Data Hygiene:** Use public, permissioned, or clearly labeled sample/synthetic inputs in your live demo and video.

---

## Explicit Blacklist: Ideas to Steer Clear Of

The organizers explicitly instruct participants to **avoid** the following saturated categories:

### 1. Generic Starter Apps
- Basic to-do lists
- Pomodoro timers
- Simple habit trackers
- Weather dashboards
- Standard note-taking apps

### 2. Overdone Wrapper Concepts
- Generic chatbots ("chat with PDF / chat with X" without a concrete task workflow)
- Standard analytics/summary dashboards
- Simple single-shot image analyzers
- AI mental health advisors / therapists
- AI job application / resume screeners
- AI nutrition / calorie coaches
- Personality analyzers

---

## Product Litmus Test (Before Writing Code)

Ask these 5 questions before locking an idea:
1. **Is it NOT on the blacklist above?**
2. **Who specifically uses it, and what concrete job does it finish in <60 seconds?**
3. **Why could this NOT exist without Gemini 4's multimodal / reasoning / audio / agentic capabilities?**
4. **Can a judge open our Cloud Run link in an incognito window and run a pre-loaded or instant real workflow in 1 click without signing up or pasting an API key?**
5. **What is the single "hard technical part" we verified and the single memorable "Wow moment"?**
