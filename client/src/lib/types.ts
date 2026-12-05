// Canonical client-side UI models for CartLah.
// Adapted directly from @shared/types in client/src/lib/api.ts.

import type {
  ProductOffer,
  PythonAuditCheck,
  SafePreferences,
  SgPlatform,
  OfferDataSource,
} from '@shared/types';

export type { SgPlatform, PythonAuditCheck };
export type DataSourceBadge = OfferDataSource;
export type TrapSeverity = 'critical' | 'warning' | 'info';

export interface UiTrap {
  code: string;
  label: string;
  severity: TrapSeverity;
  detail: string;
  savingsImpactSgd?: number;
}

export interface UiProductOffer {
  id: string;
  platform: SgPlatform;
  title: string;
  merchantName: string;
  headlinePriceSgd: number;
  shippingFeeSgd: number;
  voucherDiscountSgd: number;
  gstOrFeeSgd?: number;
  landedTotalSgd: number;
  quantityValue: number;
  quantityUnit: string;
  packLabel: string;
  unitPriceSgd: number;
  unitPriceLabel: string;
  deliveryEta: string;
  ingredients?: string[];
  dataSource: DataSourceBadge;
  sourceUrl?: string;
  productPhotoUrl?: string;
  productPhotoSourceUrl?: string;
  trapsCaught: UiTrap[];
  disqualified: boolean;
  disqualifyReason?: string;
  isWinner: boolean;
  verifiedSavingsSgd?: number;
  savingsExplanation?: string;
  rawOffer: ProductOffer;
}

export interface UiCitation {
  title: string;
  url: string;
  platform?: string;
}

export interface UiScenarioPreset {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  query: string;
  trapPreview: string;
  defaultSafePreferences?: SafePreferences;
  recommended?: boolean;
}

export interface UiSearchResponse {
  runId: string;
  query: string;
  scenarioId?: string;
  dataSource: DataSourceBadge;
  modelsUsed: string[];
  latencyMs: number;
  piiStrippedCount: number;
  sanitizedPreferencesEcho?: Record<string, unknown>;
  offers: UiProductOffer[];
  scenarios?: UiScenarioPreset[];
  citations: UiCitation[];
  summaryNote?: string;
}

export type VerifierExecutionMode = 'managed_agent_sandbox' | 'deterministic_fallback';

export interface UiVerificationState {
  status: 'idle' | 'streaming' | 'done' | 'error';
  verificationId?: string;
  mode?: VerifierExecutionMode;
  agentModel?: string;
  interactionId?: string;
  environmentId?: string;
  phases: Array<{
    name: string;
    status: 'running' | 'done' | 'error';
    detail?: string;
    timestamp: string;
  }>;
  pythonCode: string;
  stdoutLines: string[];
  stderrLines: string[];
  trapsLogged: Array<{
    platform: string;
    code: string;
    label: string;
    severity: TrapSeverity;
    detail: string;
  }>;
  auditChecks: PythonAuditCheck[];
  winnerOfferId?: string;
  winnerReasoning?: string;
  totalSavingsSgd?: number;
  latencyMs?: number;
  errorMessage?: string;
}

export interface UiAp2Mandate {
  mandateId: string;
  offerId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  currency: 'SGD';
  lockedTotalSgd: number;
  itemsHash: string;
  nonce: string;
  issuedAt: string;
  expiresAt: string;
  signature: string;
  algorithm: string;
}

export interface UiTamperRejection {
  httpStatus: number;
  error: string;
  verdict: string;
  lockedTotalSgd: number;
  presentedTotalSgd: number;
  deltaSgd: number;
  mandateId: string;
  reason: string;
  timestamp: string;
}

export interface UiAp2Receipt {
  receiptId: string;
  orderId: string;
  mandateId: string;
  platform: SgPlatform;
  merchantName: string;
  itemTitle: string;
  currency: 'SGD';
  simulatedTotalSgd: number;
  itemsHash: string;
  receiptSignature: string;
  paymentMethodSummary: string;
  paymentProvider: string;
  timestamp: string;
  webmcpAuditCount: number;
  deliverySummaryLocalOnly: {
    recipientName: string;
    blockStreet: string;
    unitNumber: string;
    postalCodeSg: string;
    mobileSg: string;
    deliveryNote: string;
  };
}
