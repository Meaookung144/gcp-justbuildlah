/**
 * CartLah — Canonical Shared Contract (Server + Client)
 * 3-Tier Privacy · Gemini 4 Search · Managed Agents SSE Verifier · AP2 Mandates · WebMCP · UCP
 */

/** Every Singapore marketplace CartLah can compare. Single source of truth for server + client. */
export const SG_PLATFORMS = [
  "Shopee SG",
  "Lazada SG",
  "FairPrice",
  "Amazon SG",
  "Taobao",
  "Qoo10 SG",
  "Carousell",
  "Cold Storage",
  "Sheng Siong",
  "Giant",
  "Watsons SG",
  "Guardian",
  "Courts",
  "Challenger",
  "Zalora SG",
] as const;
export type SgPlatform = (typeof SG_PLATFORMS)[number];
export type OfferDataSource = "live_grounded" | "verified_snapshot";

/**
 * Tier 1 — Cloud-Safe Constraints (ONLY these may be sent to Gemini / Managed Agents sandbox).
 */
export interface SafePreferences {
  allergies: string[];
  dietaryRestrictions: string[];
  maxBudgetSgd: number;
  preferUnitPrice: boolean;
  maxDeliveryDays: number;
  preferFreeShipping: boolean;
  avoidShrinkflation: boolean;
}

/**
 * Tier 2 — Device-Only PII (stored ONLY in browser localStorage; NEVER sent to Gemini or sandbox).
 * Injected locally into the checkout pane via WebMCP only after explicit AP2 user sign-off.
 */
export interface LocalPiiVault {
  fullName: string;
  mobileSg: string;
  blockAndStreet: string;
  unitNumber: string;
  postalCodeSg: string;
  email: string;
  deliveryNote: string;
}

/**
 * Full 3-Tier Privacy Model:
 * - Tier 1 (tier1CloudSafe): Sent to Gemini 4 & Managed Agents sandbox.
 * - Tier 2 (tier2LocalOnly): Stays strictly in browser localStorage; filled locally via WebMCP.
 * - Tier 3 (Payment Token): Tokenized via Google Pay TEST / Incognito Test Wallet; raw PAN never stored.
 */
export interface PrivatePreferences {
  tier1CloudSafe: SafePreferences;
  tier2LocalOnly: LocalPiiVault;
}

export const DEFAULT_SAFE_PREFERENCES: SafePreferences = {
  allergies: ["lactose", "dairy", "cow's milk", "milk powder"],
  dietaryRestrictions: ["lactose-free"],
  maxBudgetSgd: 35,
  preferUnitPrice: true,
  maxDeliveryDays: 3,
  preferFreeShipping: true,
  avoidShrinkflation: true,
};

export const DEFAULT_LOCAL_PII_VAULT: LocalPiiVault = {
  fullName: "Wei Ming Tan",
  mobileSg: "+65 9123 4567",
  blockAndStreet: "Blk 418 Bedok North Ave 2",
  unitNumber: "#08-142",
  postalCodeSg: "460418",
  email: "weiming.tan@example.sg",
  deliveryNote: "Leave at door gate riser, no doorbell please",
};

export const DEFAULT_PRIVATE_PREFERENCES: PrivatePreferences = {
  tier1CloudSafe: DEFAULT_SAFE_PREFERENCES,
  tier2LocalOnly: DEFAULT_LOCAL_PII_VAULT,
};

export type TrapType =
  | "hidden_shipping"
  | "incompatible_unit"
  | "shrinkflation"
  | "allergen_violation"
  | "hidden_gst_or_fee"
  | "budget_exceeded"
  | "slow_delivery"
  | "misleading_bundle";

export type TrapSeverity = "critical" | "high" | "medium";

export interface TrapCaught {
  id: string;
  type: TrapType;
  severity: TrapSeverity;
  badge: string;
  detail: string;
  sgdImpact?: number;
  disqualifies: boolean;
}

export interface GroundingCitation {
  title: string;
  url: string;
  snippet?: string;
}

export interface ProductOffer {
  offerId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  brand: string;
  headlinePriceSgd: number;
  shippingFeeSgd: number;
  gstOrServiceFeeSgd: number;
  voucherDiscountSgd: number;
  landedTotalSgd: number;
  unitQuantity: number;
  unitLabel: string;
  unitBase: "ml" | "g" | "count";
  normalizedPricePerBaseUnit: number;
  normalizedUnitDisplay: string;
  normalizedUnitBasisLabel: string;
  deliveryDays: number;
  deliveryLabel: string;
  ingredients: string[];
  allergenFlags: string[];
  trapsCaught: TrapCaught[];
  dataSource: OfferDataSource;
  citations: GroundingCitation[];
  productUrl: string;
  productPhotoUrl?: string;
  productPhotoSourceUrl?: string;
  verifiedStatus: "pending" | "winner" | "flagged" | "disqualified";
  savingsVsHeadlineTrapSgd?: number;
  rank?: number;
}

export interface ScenarioPreset {
  id: string;
  title: string;
  subtitle: string;
  query: string;
  badge: string;
  highlightTrapSummary: string;
  defaultSafePreferences: SafePreferences;
  expectedWinnerPlatform: SgPlatform;
}

export interface ShopSearchRequest {
  query: string;
  scenarioId?: string;
  safePreferences?: Partial<SafePreferences>;
}

export interface PrivacySanitizationAudit {
  piiFieldsStripped: string[];
  sentToCloudKeys: string[];
  zeroPiiGuaranteed: boolean;
  cloudSafePayloadPreview: SafePreferences;
}

export interface SearchPipelineMeta {
  intentModel: string;
  groundingModel: string;
  intentLatencyMs: number;
  groundingLatencyMs: number;
  totalLatencyMs: number;
  normalizedIntent: string;
  dataSourceSummary: OfferDataSource;
  groundingNote: string;
}

export interface ShopSearchResponse {
  searchId: string;
  query: string;
  scenarioId: string | null;
  scenarioTitle: string;
  offers: ProductOffer[];
  scenarios: ScenarioPreset[];
  privacyAudit: PrivacySanitizationAudit;
  pipeline: SearchPipelineMeta;
  timestamp: string;
}

export interface ShopVerifyRequest {
  searchId?: string;
  query: string;
  scenarioId?: string | null;
  offers: ProductOffer[];
  safePreferences?: Partial<SafePreferences>;
}

export type VerificationMode = "managed_agent_sandbox" | "deterministic_fallback";

export type VerificationEventType =
  | "phase"
  | "code"
  | "stdout"
  | "stderr"
  | "trap"
  | "result"
  | "done";

export interface PythonAuditCheck {
  checkId: string;
  label: string;
  passed: boolean;
  evidence: string;
}

export interface VerificationSummaryResult {
  verificationId: string;
  mode: VerificationMode;
  agentModel: string;
  interactionId?: string;
  environmentId?: string;
  winnerOfferId: string;
  winnerPlatform: SgPlatform;
  winnerLandedSgd: number;
  winnerUnitDisplay: string;
  savingsVsCheapestHeadlineSgd: number;
  savingsExplanation: string;
  totalTrapsCaught: number;
  disqualifiedCount: number;
  verifiedOffers: ProductOffer[];
  pythonAuditChecks: PythonAuditCheck[];
  latencyMs: number;
  timestamp: string;
}

export interface VerificationEvent {
  type: VerificationEventType;
  timestamp: string;
  mode?: VerificationMode;
  phase?: "sanitize" | "sandbox_boot" | "python_exec" | "trap_audit" | "verdict";
  title?: string;
  message?: string;
  code?: string;
  line?: string;
  offerId?: string;
  platform?: SgPlatform;
  trap?: TrapCaught;
  result?: VerificationSummaryResult;
  interactionId?: string;
  environmentId?: string;
}

export interface AP2MandateRequest {
  offerId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  unitLabel: string;
  lockedTotalSgd: number;
  headlinePriceSgd: number;
  shippingFeeSgd: number;
  voucherDiscountSgd: number;
  verificationId?: string;
}

export interface AP2Mandate {
  mandateId: string;
  protocol: "AP2-v1-CartLah";
  offerId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  unitLabel: string;
  currency: "SGD";
  lockedTotalSgd: number;
  itemsHash: string;
  nonce: string;
  issuedAt: string;
  expiresAt: string;
  ttlSeconds: number;
  algorithm: "HMAC-SHA256";
  signature: string;
  verificationId?: string;
}

export interface WebMCPAuditEntry {
  step: number;
  toolName: string;
  field: string;
  maskedValuePreview: string;
  mode: "webmcp_native" | "webmcp_browser_shim";
  timestamp: string;
  status: "filled" | "verified";
}

export interface AP2CompleteRequest {
  mandateId: string;
  signature: string;
  nonce: string;
  presentedTotalSgd: number;
  paymentMethod: "google_pay_test" | "incognito_test_wallet";
  paymentToken: string;
  webmcpMode?: "webmcp_native" | "webmcp_browser_shim";
  webmcpAuditLog?: WebMCPAuditEntry[];
}

export interface AP2TamperRejectionResponse {
  ok: false;
  error: "AP2_PRICE_TAMPER_DETECTED";
  verdict: "PAYMENT_BLOCKED";
  mandateId: string;
  currency: "SGD";
  lockedTotalSgd: number;
  presentedTotalSgd: number;
  deltaSgd: number;
  reason: string;
  timestamp: string;
}

export interface AP2ErrorRejectionResponse {
  ok: false;
  error:
    | "AP2_MANDATE_NOT_FOUND"
    | "AP2_INVALID_SIGNATURE"
    | "AP2_MANDATE_EXPIRED"
    | "AP2_NONCE_REPLAY_DETECTED"
    | "AP2_INVALID_PAYMENT_TOKEN";
  verdict: "PAYMENT_BLOCKED";
  mandateId?: string;
  reason: string;
  timestamp: string;
}

export interface AP2CompleteSuccessResponse {
  ok: true;
  verdict: "DEMO_CHECKOUT_VERIFIED";
  receiptId: string;
  mandateId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  currency: "SGD";
  simulatedTotalSgd: number;
  itemsHash: string;
  paymentMethod: "google_pay_test" | "incognito_test_wallet";
  paymentTokenPreview: string;
  receiptSignature: string;
  algorithm: "HMAC-SHA256";
  webmcpMode: "webmcp_native" | "webmcp_browser_shim";
  webmcpAuditLog: WebMCPAuditEntry[];
  ucpManifestUrl: "/.well-known/ucp";
  timestamp: string;
}

export type AP2CompleteResponse =
  | AP2CompleteSuccessResponse
  | AP2TamperRejectionResponse
  | AP2ErrorRejectionResponse;

export interface HealthResponse {
  ok: true;
  service: "cartlah";
  region: string;
  models: {
    intent: string;
    grounding: string;
    sandboxAgent: string;
  };
  liveGeminiConfigured: boolean;
  uptimeSec: number;
  timestamp: string;
}

export interface UCPManifest {
  protocol: "UCP";
  version: "2026-01";
  service: {
    name: "CartLah";
    tagline: string;
    region: string;
    country: "SG";
    currency: "SGD";
  };
  supportedPlatforms: SgPlatform[];
  capabilities: {
    discovery: {
      groundedSearch: boolean;
      botProofNoScraping: boolean;
      models: string[];
    };
    verification: {
      managedAgentsSandbox: boolean;
      agentId: string;
      deterministicFallback: boolean;
      checks: string[];
    };
    ap2Mandate: {
      enabled: boolean;
      signingAlgorithm: "HMAC-SHA256";
      mandateTtlSeconds: number;
      singleUseNonce: boolean;
      tamperRejectionHttpStatus: 409;
      toleranceSgd: number;
    };
    webmcp: {
      enabled: boolean;
      incognitoShimFallback: boolean;
      leastPrivilegePiiBoundary: "device_local_only";
      toolNames: string[];
    };
    payments: {
      googlePay: {
        environment: "TEST";
        currencyCode: "SGD";
        countryCode: "SG";
        incognitoTestWalletFallback: boolean;
      };
    };
  };
  endpoints: {
    health: "/api/health";
    ucp: "/.well-known/ucp";
    search: "/api/shop/search";
    verify: "/api/shop/verify";
    ap2Mandate: "/api/ap2/mandate";
    ap2Complete: "/api/ap2/complete";
  };
}
