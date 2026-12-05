import type {
  AP2CompleteRequest,
  AP2CompleteSuccessResponse,
  AP2ErrorRejectionResponse,
  AP2Mandate,
  AP2MandateRequest,
  AP2TamperRejectionResponse,
  ProductOffer,
  SafePreferences,
  ScenarioPreset,
  ShopSearchRequest,
  ShopSearchResponse,
  ShopVerifyRequest,
  TrapCaught,
  VerificationEvent,
  WebMCPAuditEntry,
} from '@shared/types';
import type {
  TrapSeverity,
  UiAp2Mandate,
  UiAp2Receipt,
  UiCitation,
  UiProductOffer,
  UiScenarioPreset,
  UiSearchResponse,
  UiTamperRejection,
  UiTrap,
} from './types';
import type { GooglePayTokenPayload } from './gpay';
import type { SgCheckoutFormFields, WebMcpAuditEntry, WebMcpMode } from './webmcp';

function mapSeverity(sev: TrapCaught['severity']): TrapSeverity {
  if (sev === 'critical') return 'critical';
  if (sev === 'high') return 'warning';
  return 'info';
}

export function mapTrapToUi(trap: TrapCaught): UiTrap {
  return {
    code: trap.type,
    label: trap.badge,
    severity: mapSeverity(trap.severity),
    detail: trap.detail,
    savingsImpactSgd: trap.sgdImpact,
  };
}

export function mapOfferToUi(offer: ProductOffer): UiProductOffer {
  const trapsCaught = (offer.trapsCaught ?? []).map(mapTrapToUi);
  const disqualified =
    offer.verifiedStatus === 'disqualified' ||
    (offer.trapsCaught ?? []).some((t) => t.disqualifies);
  const disqualifyTrap = (offer.trapsCaught ?? []).find((t) => t.disqualifies);

  return {
    id: offer.offerId,
    platform: offer.platform,
    title: offer.itemTitle,
    merchantName: offer.merchantName,
    headlinePriceSgd: offer.headlinePriceSgd,
    shippingFeeSgd: offer.shippingFeeSgd,
    voucherDiscountSgd: offer.voucherDiscountSgd,
    gstOrFeeSgd: offer.gstOrServiceFeeSgd,
    landedTotalSgd: offer.landedTotalSgd,
    quantityValue: offer.unitQuantity,
    quantityUnit: offer.unitBase,
    packLabel: offer.unitLabel,
    unitPriceSgd: offer.normalizedPricePerBaseUnit,
    unitPriceLabel: offer.normalizedUnitDisplay,
    deliveryEta: offer.deliveryLabel,
    ingredients: offer.ingredients,
    dataSource: offer.dataSource,
    sourceUrl: offer.productUrl,
    productPhotoUrl: offer.productPhotoUrl,
    productPhotoSourceUrl: offer.productPhotoSourceUrl,
    trapsCaught,
    disqualified,
    disqualifyReason: disqualifyTrap?.detail,
    isWinner: offer.verifiedStatus === 'winner',
    verifiedSavingsSgd: offer.savingsVsHeadlineTrapSgd,
    rawOffer: offer,
  };
}

export function mapScenarioToUi(preset: ScenarioPreset, index: number): UiScenarioPreset {
  return {
    id: preset.id,
    badge: preset.badge,
    title: `${preset.title} · ${preset.subtitle}`,
    subtitle: preset.highlightTrapSummary,
    query: preset.query,
    trapPreview: `Target Winner: ${preset.expectedWinnerPlatform} · Budget ≤ S$${preset.defaultSafePreferences.maxBudgetSgd}`,
    defaultSafePreferences: preset.defaultSafePreferences,
    recommended: index === 0,
  };
}

export function mapMandateToUi(mandate: AP2Mandate): UiAp2Mandate {
  return {
    mandateId: mandate.mandateId,
    offerId: mandate.offerId,
    platform: mandate.platform,
    merchantName: mandate.merchantName,
    itemTitle: mandate.itemTitle,
    currency: mandate.currency,
    lockedTotalSgd: mandate.lockedTotalSgd,
    itemsHash: mandate.itemsHash,
    nonce: mandate.nonce,
    issuedAt: mandate.issuedAt,
    expiresAt: mandate.expiresAt,
    signature: mandate.signature,
    algorithm: mandate.algorithm,
  };
}

export async function searchShopOffers(
  query: string,
  safePreferences: SafePreferences,
  scenarioId?: string,
  signal?: AbortSignal,
): Promise<UiSearchResponse> {
  const body: ShopSearchRequest = {
    query,
    scenarioId,
    safePreferences,
  };

  const res = await fetch('/api/shop/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Search failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as ShopSearchResponse;
  const offers = (data.offers ?? []).map(mapOfferToUi);

  // Deduplicate citations across all offers
  const citationMap = new Map<string, UiCitation>();
  for (const o of data.offers ?? []) {
    for (const c of o.citations ?? []) {
      if (c.url && !citationMap.has(c.url)) {
        citationMap.set(c.url, {
          title: c.title || o.itemTitle,
          url: c.url,
          platform: o.platform,
        });
      }
    }
  }

  return {
    runId: data.searchId,
    query: data.query,
    scenarioId: data.scenarioId ?? undefined,
    dataSource: data.pipeline?.dataSourceSummary ?? 'verified_snapshot',
    modelsUsed: [
      data.pipeline?.intentModel ?? 'gemini-4-hydrogen',
      data.pipeline?.groundingModel ?? 'gemini-4-neon',
    ],
    latencyMs: data.pipeline?.totalLatencyMs ?? 0,
    piiStrippedCount: data.privacyAudit?.piiFieldsStripped?.length ?? 0,
    sanitizedPreferencesEcho: data.privacyAudit?.cloudSafePayloadPreview as unknown as Record<
      string,
      unknown
    >,
    offers,
    scenarios: Array.isArray(data.scenarios)
      ? data.scenarios.map((s, idx) => mapScenarioToUi(s, idx))
      : undefined,
    citations: Array.from(citationMap.values()),
    summaryNote: data.pipeline?.groundingNote,
  };
}

export async function streamShopVerification(
  params: {
    searchId?: string;
    query: string;
    scenarioId?: string;
    offers: UiProductOffer[];
    safePreferences: SafePreferences;
  },
  onEvent: (event: VerificationEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const payload: ShopVerifyRequest = {
    searchId: params.searchId,
    query: params.query,
    scenarioId: params.scenarioId ?? null,
    offers: params.offers.map((o) => o.rawOffer),
    safePreferences: params.safePreferences,
  };

  const res = await fetch('/api/shop/verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Verification failed (${res.status}): ${errText || res.statusText}`);
  }

  if (!res.body) {
    throw new Error('Verification stream returned empty body');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processBlock = (block: string) => {
    const lines = block.split(/\r?\n/);
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length === 0) return;
    const rawJson = dataLines.join('\n').trim();
    if (!rawJson || rawJson === '[DONE]') return;
    try {
      const parsed = JSON.parse(rawJson) as VerificationEvent;
      onEvent(parsed);
    } catch {
      // ignore malformed keepalive frames
    }
  };

  const drainCompletedBlocks = () => {
    let sepIndex = buffer.search(/\r?\n\r?\n/);
    while (sepIndex !== -1) {
      const block = buffer.slice(0, sepIndex);
      const match = buffer.slice(sepIndex).match(/^\r?\n\r?\n/);
      buffer = buffer.slice(sepIndex + (match ? match[0].length : 2));
      if (block.trim()) {
        processBlock(block);
      }
      sepIndex = buffer.search(/\r?\n\r?\n/);
    }
  };

  try {
    while (true) {
      if (signal?.aborted) break;
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      drainCompletedBlocks();
    }

    buffer += decoder.decode();
    drainCompletedBlocks();
    if (buffer.trim()) {
      processBlock(buffer);
    }
  } finally {
    if (signal?.aborted) {
      await reader.cancel().catch(() => {
        // ignore cancellation error
      });
    }
    reader.releaseLock();
  }
}

export async function requestAp2Mandate(
  offer: UiProductOffer,
  verificationId?: string,
): Promise<UiAp2Mandate> {
  const payload: AP2MandateRequest = {
    offerId: offer.id,
    platform: offer.platform,
    merchantName: offer.merchantName,
    itemTitle: offer.title,
    unitLabel: offer.packLabel,
    lockedTotalSgd: offer.landedTotalSgd,
    headlinePriceSgd: offer.headlinePriceSgd,
    shippingFeeSgd: offer.shippingFeeSgd,
    voucherDiscountSgd: offer.voucherDiscountSgd,
    verificationId,
  };

  const res = await fetch('/api/ap2/mandate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AP2 Mandate creation failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as AP2Mandate;
  return mapMandateToUi(data);
}

function toSharedWebMcpMode(mode: WebMcpMode): 'webmcp_native' | 'webmcp_browser_shim' {
  return mode === 'native' ? 'webmcp_native' : 'webmcp_browser_shim';
}

function mapAuditEntriesToShared(entries: WebMcpAuditEntry[]): WebMCPAuditEntry[] {
  return entries.map((entry, idx) => {
    const isRegister = entry.jsonRpcMethod === 'tools/register';
    const field = isRegister
      ? 'tool_schema'
      : (Object.keys(entry.argsPreview).join(', ') || 'sg_checkout').slice(0, 40);
    return {
      step: idx + 1,
      toolName: entry.toolName,
      field,
      maskedValuePreview: entry.resultSummary.slice(0, 120),
      mode: toSharedWebMcpMode(entry.mode),
      timestamp: entry.timestamp,
      status: entry.toolName.includes('verify') ? 'verified' : 'filled',
    };
  });
}

export type CompleteAp2Outcome =
  | { ok: true; receipt: UiAp2Receipt }
  | { ok: false; tamper: UiTamperRejection };

export async function completeAp2Checkout(params: {
  mandate: UiAp2Mandate;
  presentedTotalSgd: number;
  payment: GooglePayTokenPayload;
  webMcpMode: WebMcpMode;
  webMcpAuditLog: WebMcpAuditEntry[];
  deliveryFields: SgCheckoutFormFields;
}): Promise<CompleteAp2Outcome> {
  const body: AP2CompleteRequest = {
    mandateId: params.mandate.mandateId,
    signature: params.mandate.signature,
    nonce: params.mandate.nonce,
    presentedTotalSgd: params.presentedTotalSgd,
    paymentMethod: params.payment.provider,
    paymentToken: params.payment.paymentToken,
    webmcpMode: toSharedWebMcpMode(params.webMcpMode),
    webmcpAuditLog: mapAuditEntriesToShared(params.webMcpAuditLog),
  };

  const res = await fetch('/api/ap2/complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const rawText = await res.text().catch(() => '');
  let json:
    | AP2CompleteSuccessResponse
    | AP2TamperRejectionResponse
    | AP2ErrorRejectionResponse;
  try {
    json = JSON.parse(rawText) as
      | AP2CompleteSuccessResponse
      | AP2TamperRejectionResponse
      | AP2ErrorRejectionResponse;
  } catch {
    throw new Error(`AP2 checkout failed (${res.status}): ${rawText.slice(0, 160) || res.statusText}`);
  }

  if ('error' in json && json.error === 'AP2_PRICE_TAMPER_DETECTED') {
    const tamperJson = json as AP2TamperRejectionResponse;
    const locked = tamperJson.lockedTotalSgd ?? params.mandate.lockedTotalSgd;
    const presented = tamperJson.presentedTotalSgd ?? params.presentedTotalSgd;
    const delta =
      typeof tamperJson.deltaSgd === 'number'
        ? tamperJson.deltaSgd
        : Number((presented - locked).toFixed(2));

    return {
      ok: false,
      tamper: {
        httpStatus: res.status || 409,
        error: tamperJson.error,
        verdict: tamperJson.verdict || 'PAYMENT_BLOCKED',
        lockedTotalSgd: locked,
        presentedTotalSgd: presented,
        deltaSgd: delta,
        mandateId: tamperJson.mandateId || params.mandate.mandateId,
        reason:
          tamperJson.reason ||
          `Presented total S$${presented.toFixed(2)} drifted from AP2 locked cap S$${locked.toFixed(2)}`,
        timestamp: tamperJson.timestamp || new Date().toISOString(),
      },
    };
  }

  if (!res.ok || !json.ok) {
    const errJson = json as AP2ErrorRejectionResponse;
    const codePrefix = errJson.error ? `[${errJson.error}] ` : '';
    throw new Error(`${codePrefix}${errJson.reason || `AP2 checkout rejected (${res.status})`}`);
  }

  const okJson = json as AP2CompleteSuccessResponse;
  return {
    ok: true,
    receipt: {
      receiptId: okJson.receiptId,
      orderId: `SG-${okJson.receiptId.slice(-8).toUpperCase()}`,
      mandateId: okJson.mandateId,
      platform: okJson.platform,
      merchantName: okJson.merchantName,
      itemTitle: okJson.itemTitle,
      currency: okJson.currency,
      simulatedTotalSgd: okJson.simulatedTotalSgd,
      itemsHash: okJson.itemsHash,
      receiptSignature: okJson.receiptSignature,
      paymentMethodSummary: `${params.payment.cardNetwork} •••• ${params.payment.cardLastFour} (${
        okJson.paymentMethod === 'google_pay_test' ? 'Google Pay TEST' : 'Incognito Test Wallet'
      } · SGD)`,
      paymentProvider: okJson.paymentMethod,
      timestamp: okJson.timestamp,
      webmcpAuditCount: params.webMcpAuditLog.length,
      deliverySummaryLocalOnly: params.deliveryFields,
    },
  };
}
