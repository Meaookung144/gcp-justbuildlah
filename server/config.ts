import "dotenv/config";
import crypto from "node:crypto";

const ephemeralAp2Secret = crypto.randomBytes(32).toString("hex");

const isPlaceholderKey = (k: string) => /^(?:your_|paste_|replace_|<)/i.test(k);

/**
 * Gemini key pool, in failover order: GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3,
 * then any comma-separated extras in GEMINI_API_KEYS. Blanks, placeholders and duplicates are dropped.
 */
function loadGeminiApiKeys(): string[] {
  const raw = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    ...(process.env.GEMINI_API_KEYS || "").split(","),
  ];
  const keys: string[] = [];
  for (const v of raw) {
    const k = (v || "").trim();
    if (k && !isPlaceholderKey(k) && !keys.includes(k)) keys.push(k);
  }
  return keys;
}

const geminiApiKeys = loadGeminiApiKeys();

export const CONFIG = {
  port: Number(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || "development",
  region: process.env.CLOUD_RUN_REGION || "asia-southeast1",
  canonicalHost: (process.env.CANONICAL_HOST || "").trim().toLowerCase(),
  geminiApiKey: geminiApiKeys[0] ?? "",
  geminiApiKeys,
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
  return CONFIG.geminiApiKeys.length > 0;
}

// Per-key 429 cooldowns. A key that hits quota is skipped until its cooldown ends;
// the service only counts as "cooling down" once every key is.
const geminiKeyCooldownUntilMs = new Map<string, number>();

function isKeyCoolingDown(key: string): boolean {
  return Date.now() < (geminiKeyCooldownUntilMs.get(key) ?? 0);
}

/**
 * Marks one key as quota-exhausted, or every key when none is given.
 */
export function markGeminiQuotaExhausted(cooldownMs = 60_000, key?: string): void {
  const until = Date.now() + cooldownMs;
  for (const k of key ? [key] : CONFIG.geminiApiKeys) {
    geminiKeyCooldownUntilMs.set(k, Math.max(geminiKeyCooldownUntilMs.get(k) ?? 0, until));
  }
}

export function isGeminiQuotaCoolingDown(): boolean {
  return CONFIG.geminiApiKeys.length > 0 && CONFIG.geminiApiKeys.every(isKeyCoolingDown);
}

export function isGeminiQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
}

/**
 * Runs `call` with the first key not in cooldown. On a quota error (HTTP 429) that key is
 * put in cooldown and the call is retried with the next one. Other errors are thrown as-is.
 * Throws the last quota error once every key is exhausted.
 */
export async function withGeminiKeyFailover<T>(
  call: (apiKey: string) => Promise<T>,
  cooldownMs = 45_000
): Promise<T> {
  let lastErr: unknown = new Error("Gemini API quota limit reached (HTTP 429): all keys cooling down");
  for (const key of CONFIG.geminiApiKeys) {
    if (isKeyCoolingDown(key)) continue;
    try {
      return await call(key);
    } catch (err) {
      if (!isGeminiQuotaError(err)) throw err;
      markGeminiQuotaExhausted(cooldownMs, key);
      lastErr = err;
    }
  }
  throw lastErr;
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
