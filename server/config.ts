import "dotenv/config";
import crypto from "node:crypto";

const ephemeralAp2Secret = crypto.randomBytes(32).toString("hex");

export const CONFIG = {
  port: Number(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || "development",
  region: process.env.CLOUD_RUN_REGION || "asia-southeast1",
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  models: {
    intent: process.env.GEMINI_MODEL_FAST || "gemini-4-hydrogen",
    grounding: process.env.GEMINI_MODEL_REASON || "gemini-4-neon",
    sandboxAgent: process.env.GEMINI_MANAGED_AGENT || "antigravity-preview-09-2026",
  },
  ap2Secret: (process.env.AP2_HMAC_SECRET || "").trim() || ephemeralAp2Secret,
  githubRepoUrl:
    process.env.GITHUB_REPO_URL || "https://github.com/Meaookung144/gcp-justbuildlah",
  searchIntentTimeoutMs: 4_500,
  // Gemini 4 Search grounding measured 12–30s with low thinking (up to ~50s at default thinking).
  // neon regularly runs 30–40s on multi-retailer queries, so the cap leaves room for that
  // plus the hydrogen hedge (started at groundingHedgeDelayMs; it answers in ~9–20s).
  searchGroundingTimeoutMs: 45_000,
  groundingHedgeDelayMs: 10_000,
  groundingRedirectTimeoutMs: 4_500,
  verifySandboxTimeoutMs: 32_000,
  ap2MandateTtlSeconds: 300,
  startedAtMs: Date.now(),
} as const;

export function hasLiveGeminiKey(): boolean {
  const k = CONFIG.geminiApiKey;
  return k.length > 0 && !/^(?:your_|paste_|replace_|<)/i.test(k);
}

let geminiQuotaCooldownUntilMs = 0;

export function markGeminiQuotaExhausted(cooldownMs = 60_000): void {
  geminiQuotaCooldownUntilMs = Math.max(geminiQuotaCooldownUntilMs, Date.now() + cooldownMs);
}

export function isGeminiQuotaCoolingDown(): boolean {
  return Date.now() < geminiQuotaCooldownUntilMs;
}

/**
 * Produces a concise, UI-safe error summary without leaking keys or raw JSON payloads.
 */
export function summarizeGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "unknown error");
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return "Gemini API quota limit reached (HTTP 429)";
  }
  if (/401|403|API_KEY_INVALID|PERMISSION_DENIED|unauthenticated/i.test(raw)) {
    return "Gemini API key unauthorized or invalid";
  }
  if (/404|NOT_FOUND/i.test(raw)) {
    return "Requested Gemini endpoint unavailable";
  }
  if (/timed out|exceeded.*cap|AbortError|aborted/i.test(raw)) {
    return "Gemini request timed out";
  }
  const stripped = raw.replace(/\{[\s\S]*\}/g, "").replace(/\s+/g, " ").trim();
  return (stripped || "Gemini service temporarily unavailable").slice(0, 96);
}
