import type {
  ProductOffer,
  SafePreferences,
  ScenarioPreset,
  ShopSearchRequest,
  ShopSearchResponse,
  ShopVerifyRequest,
  TrapCaught,
  VerificationEvent,
} from '@shared/types';
import type {
  TrapSeverity,
  UiCitation,
  UiProductOffer,
  UiScenarioPreset,
  UiSearchResponse,
  UiTrap,
} from './types';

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
