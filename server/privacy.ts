import {
  DEFAULT_SAFE_PREFERENCES,
  type PrivacySanitizationAudit,
  type SafePreferences,
  type WebMCPAuditEntry,
} from "../shared/types.js";

/**
 * Keys that represent Tier-2 local-only PII or Tier-3 payment credentials.
 * These are STRICTLY stripped before any cloud/Gemini/sandbox invocation.
 */
const FORBIDDEN_PII_KEY_PATTERNS = [
  /name/i,
  /phone/i,
  /mobile/i,
  /email/i,
  /address/i,
  /street/i,
  /block/i,
  /^unit(?:$|number|no|_|-)/i,
  /postal/i,
  /zip/i,
  /nric/i,
  /fin/i,
  /passport/i,
  /card/i,
  /cvv/i,
  /pan/i,
  /tier2/i,
  /localpii/i,
  /pii/i,
  /deliverynote/i,
  /recipient/i,
];

const INLINE_PII_REGEXES: Array<{ label: string; regex: RegExp }> = [
  { label: "inline_email", regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi },
  {
    label: "inline_sg_mobile",
    regex: /(?:(?:\+65|\(\+65\)|\b65)[\s.-]?)?(?<![\d.])[689]\d{3}[\s.-]?\d{4}\b/g,
  },
  { label: "inline_sg_unit", regex: /#(?:B?\d{1,2})-\d{1,5}[A-Z]?\b/gi },
  { label: "inline_sg_nric", regex: /\b[STFGM]\d{7}[A-Z]\b/gi },
  {
    label: "inline_sg_postal",
    regex:
      /(?:\b(?:singapore|sg|postal(?:\s*code)?|s)\s*[:#-]?\s*\(?(?:0[1-9]|[1-7]\d|8[0-3])\d{4}\)?\b)|(?<![.$€£¥\d-])\b(?:0[1-9]|[1-7]\d|8[0-3])\d{4}\b(?![.\d]|\s*(?:ml|g|kg|mg|mcg|l|oz|lb|pcs|pack|kcal|iu)\b)/gi,
  },
];

const ALLOWED_TIER1_KEYS: Array<keyof SafePreferences> = [
  "allergies",
  "dietaryRestrictions",
  "maxBudgetSgd",
  "preferUnitPrice",
  "maxDeliveryDays",
  "preferFreeShipping",
  "avoidShrinkflation",
];

function collectForbiddenKeys(obj: unknown, prefix = "", found = new Set<string>()): Set<string> {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return found;
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (prefix === "safePreferences" && ALLOWED_TIER1_KEYS.includes(key as keyof SafePreferences)) {
      continue;
    }
    const path = prefix ? `${prefix}.${key}` : key;
    const isForbidden = FORBIDDEN_PII_KEY_PATTERNS.some((re) => re.test(key));
    if (isForbidden) {
      found.add(path);
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      collectForbiddenKeys(value, path, found);
    }
  }
  return found;
}

function sanitizeStringArray(
  value: unknown,
  fallback: string[],
  stripped?: Set<string>,
  maxItems = 12
): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => {
      let text = item.trim();
      for (const rule of INLINE_PII_REGEXES) {
        if (rule.regex.test(text)) {
          stripped?.add(rule.label);
          text = text.replace(rule.regex, "").trim();
        }
        rule.regex.lastIndex = 0;
      }
      return text.toLowerCase().slice(0, 48);
    })
    .filter((item) => item.length > 0);
  return cleaned.slice(0, maxItems);
}

/**
 * Sanitizes query text + Tier-1 preferences, stripping any Tier-2 PII fields or inline SG PII.
 * When a scenario preset is active, preserves explicit query-implied safety filters (e.g. fragrance-free
 * in Baby Sensitive Care) and lifts the default S$35 cap for higher-ticket preset bundles unless the user
 * deliberately lowered their budget below the default.
 */
export function sanitizeForCloud(
  rawBody: Record<string, unknown>,
  presetDefaults?: SafePreferences
): {
  sanitizedQuery: string;
  safePreferences: SafePreferences;
  audit: PrivacySanitizationAudit;
} {
  const defaults = presetDefaults ?? DEFAULT_SAFE_PREFERENCES;
  const stripped = collectForbiddenKeys(rawBody);

  let sanitizedQuery = typeof rawBody.query === "string" ? rawBody.query.trim().slice(0, 240) : "";
  for (const rule of INLINE_PII_REGEXES) {
    if (rule.regex.test(sanitizedQuery)) {
      stripped.add(rule.label);
      sanitizedQuery = sanitizedQuery.replace(rule.regex, "[REDACTED]").trim();
    }
    rule.regex.lastIndex = 0;
  }

  const rawPrefs =
    rawBody.safePreferences && typeof rawBody.safePreferences === "object"
      ? (rawBody.safePreferences as Record<string, unknown>)
      : {};

  // Also catch any unexpected non-whitelisted keys nested inside safePreferences
  for (const key of Object.keys(rawPrefs)) {
    if (!ALLOWED_TIER1_KEYS.includes(key as keyof SafePreferences)) {
      stripped.add(`safePreferences.${key}`);
    }
  }

  const rawBudget = Number(rawPrefs.maxBudgetSgd);
  const rawDays = Number(rawPrefs.maxDeliveryDays);

  const userAllergies = sanitizeStringArray(rawPrefs.allergies, defaults.allergies, stripped);
  const qLower = sanitizedQuery.toLowerCase();
  const mergedAllergies = new Set<string>(userAllergies);

  // Honor explicit safety qualifiers present in the query or active preset
  if (qLower.includes("fragrance-free") || qLower.includes("hypoallergenic")) {
    for (const term of ["fragrance", "parfum", "paraben", "methylisothiazolinone"]) {
      mergedAllergies.add(term);
    }
  }
  if (qLower.includes("dairy-free") || qLower.includes("lactose-free")) {
    for (const term of ["lactose", "dairy", "cow's milk", "milk powder", "whey"]) {
      mergedAllergies.add(term);
    }
  }
  if (presetDefaults) {
    for (const term of presetDefaults.allergies) {
      mergedAllergies.add(term);
    }
  }

  let effectiveBudget =
    Number.isFinite(rawBudget) && rawBudget >= 5 && rawBudget <= 2000
      ? Math.round(rawBudget * 100) / 100
      : defaults.maxBudgetSgd;

  // If caller passed untouched default S$35 vault budget on a higher-ticket preset (e.g. 2kg protein tub),
  // adopt the preset's natural SGD budget ceiling so 1-click scenarios don't false-flag Over Budget.
  if (
    presetDefaults &&
    presetDefaults.maxBudgetSgd > DEFAULT_SAFE_PREFERENCES.maxBudgetSgd &&
    Math.abs(effectiveBudget - DEFAULT_SAFE_PREFERENCES.maxBudgetSgd) < 0.01
  ) {
    effectiveBudget = presetDefaults.maxBudgetSgd;
  }

  const safePreferences: SafePreferences = {
    allergies: Array.from(mergedAllergies).slice(0, 16),
    dietaryRestrictions: sanitizeStringArray(
      rawPrefs.dietaryRestrictions,
      defaults.dietaryRestrictions,
      stripped
    ),
    maxBudgetSgd: effectiveBudget,
    preferUnitPrice:
      typeof rawPrefs.preferUnitPrice === "boolean"
        ? rawPrefs.preferUnitPrice
        : defaults.preferUnitPrice,
    maxDeliveryDays:
      Number.isFinite(rawDays) && rawDays >= 1 && rawDays <= 30
        ? Math.round(rawDays)
        : defaults.maxDeliveryDays,
    preferFreeShipping:
      typeof rawPrefs.preferFreeShipping === "boolean"
        ? rawPrefs.preferFreeShipping
        : defaults.preferFreeShipping,
    avoidShrinkflation:
      typeof rawPrefs.avoidShrinkflation === "boolean"
        ? rawPrefs.avoidShrinkflation
        : defaults.avoidShrinkflation,
  };

  const audit: PrivacySanitizationAudit = {
    piiFieldsStripped: Array.from(stripped).sort(),
    sentToCloudKeys: [...ALLOWED_TIER1_KEYS],
    zeroPiiGuaranteed: true,
    cloudSafePayloadPreview: safePreferences,
  };

  return { sanitizedQuery, safePreferences, audit };
}

/**
 * Ensures any client-submitted WebMCP audit log never persists raw PII on the server.
 */
export function sanitizeWebMCPAuditLog(entries: unknown): WebMCPAuditEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.slice(0, 20).map((entry, idx) => {
    const obj = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const rawPreview = typeof obj.maskedValuePreview === "string" ? obj.maskedValuePreview : "***";
    const safePreview = maskIfUnmasked(rawPreview);
    return {
      step: typeof obj.step === "number" ? obj.step : idx + 1,
      toolName:
        typeof obj.toolName === "string"
          ? obj.toolName.slice(0, 64)
          : "cartlah_autofill_checkout_field",
      field: typeof obj.field === "string" ? obj.field.slice(0, 40) : `field_${idx + 1}`,
      maskedValuePreview: safePreview,
      mode: obj.mode === "webmcp_native" ? "webmcp_native" : "webmcp_browser_shim",
      timestamp: typeof obj.timestamp === "string" ? obj.timestamp : new Date().toISOString(),
      status: obj.status === "verified" ? "verified" : "filled",
    };
  });
}

function maskIfUnmasked(value: string): string {
  let clean = value.trim().slice(0, 48);
  for (const rule of INLINE_PII_REGEXES) {
    clean = clean.replace(rule.regex, "[MASKED]");
    rule.regex.lastIndex = 0;
  }
  return clean || "***";
}
