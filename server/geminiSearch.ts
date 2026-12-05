import crypto from "node:crypto";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  CONFIG,
  hasLiveGeminiKey,
  isGeminiQuotaCoolingDown,
  summarizeGeminiError,
  withGeminiKeyFailover,
} from "./config.js";
import {
  getScenarioOffers,
  resolveScenarioPreset,
  SCENARIO_PRESETS,
} from "./scenarios.js";
import type {
  GroundingCitation,
  OfferDataSource,
  PrivacySanitizationAudit,
  ProductOffer,
  SafePreferences,
  SgPlatform,
  ShopSearchResponse,
} from "../shared/types.js";
import { SG_PLATFORMS } from "../shared/types.js";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function extractGroundingCitations(response: unknown): GroundingCitation[] {
  const res = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = res?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const citations: GroundingCitation[] = [];
  const seen = new Set<string>();

  for (const chunk of chunks) {
    const url = chunk?.web?.uri?.trim();
    const title = chunk?.web?.title?.trim() || "Singapore Merchant Grounding Result";
    if (!url || seen.has(url)) continue;
    seen.add(url);
    citations.push({ title, url });
    if (citations.length >= 8) break;
  }
  return citations;
}

function tryParseJsonArray(text: string): Array<Record<string, unknown>> | null {
  try {
    const fenced = text.match(/```json\s*([\s\S]*?)```/i);
    const raw = fenced ? fenced[1].trim() : text.trim();
    const start = raw.indexOf("[");
    const end = raw.lastIndexOf("]");
    if (start === -1 || end <= start) return null;
    const parsed = JSON.parse(raw.slice(start, end + 1));
    return Array.isArray(parsed) ? (parsed as Array<Record<string, unknown>>) : null;
  } catch {
    return null;
  }
}

const PLATFORM_HOSTS: Record<SgPlatform, string[]> = {
  "Shopee SG": ["shopee.sg"],
  "Lazada SG": ["lazada.sg"],
  FairPrice: ["fairprice.com.sg"],
  "Amazon SG": ["amazon.sg"],
  Taobao: ["taobao.com", "tmall.com"],
  "Qoo10 SG": ["qoo10.sg"],
  Carousell: ["carousell.sg"],
  "Cold Storage": ["coldstorage.com.sg"],
  "Sheng Siong": ["shengsiong.com.sg"],
  Giant: ["giant.sg"],
  "Watsons SG": ["watsons.com.sg"],
  Guardian: ["guardian.com.sg"],
  Courts: ["courts.com.sg"],
  Challenger: ["challenger.sg"],
  "Zalora SG": ["zalora.sg"],
};

const PLATFORM_LIST_TEXT = SG_PLATFORMS.join(", ");

const LISTING_IMAGE_TIMEOUT_MS = 3500;
const LISTING_IMAGE_MAX_BYTES = 600_000;

/** Pull the product photo a retailer page advertises (og:image / twitter:image / image_src). */
async function fetchListingImage(pageUrl: string): Promise<string | undefined> {
  try {
    const res = await fetch(pageUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(LISTING_IMAGE_TIMEOUT_MS),
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-SG,en;q=0.9",
      },
    });
    if (!res.ok || !res.body || !/html/i.test(res.headers.get("content-type") ?? "")) return undefined;
    // Only the <head> matters: read a bounded prefix of the page.
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    while (html.length < LISTING_IMAGE_MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
    void reader.cancel().catch(() => undefined);
    const patterns = [
      /<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["'][^>]*content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["']/i,
      /<link[^>]+rel=["']image_src["'][^>]*href=["']([^"']+)["']/i,
    ];
    for (const pattern of patterns) {
      const raw = html.match(pattern)?.[1]?.trim().replace(/&amp;/g, "&");
      if (!raw) continue;
      const resolved = new URL(raw, res.url || pageUrl);
      if (resolved.protocol === "https:" || resolved.protocol === "http:") return resolved.toString();
    }
  } catch {
    /* image is optional: the card falls back to the shop logo */
  }
  return undefined;
}

async function attachListingImages(offers: ProductOffer[]): Promise<void> {
  await Promise.all(
    offers
      .filter((offer) => !offer.productPhotoUrl && offer.productUrl)
      .map(async (offer) => {
        const image = await fetchListingImage(offer.productUrl);
        if (image) {
          offer.productPhotoUrl = image;
          offer.productPhotoSourceUrl = offer.productUrl;
        }
      }),
  );
}

const GROUNDING_REDIRECT_HOST = "vertexaisearch.cloud.google.com";

/**
 * Gemini 4 Search grounding cites sources as Google redirect links
 * (vertexaisearch.cloud.google.com/grounding-api-redirect/...) inside the answer text,
 * and may return no groundingMetadata at all. Resolve each redirect (without following it)
 * to the real retailer URL, rewrite the hint's productUrl, and record it as a citation.
 * Only URLs that came from a Google grounding redirect become citations.
 */
async function resolveGroundingRedirects(
  hints: Array<Record<string, unknown>> | null,
  timeoutMs: number,
): Promise<GroundingCitation[]> {
  if (!hints) return [];
  const results = await Promise.all(
    hints.map(async (hint) => {
      const rawUrl = typeof hint.productUrl === "string" ? hint.productUrl.trim() : "";
      let host = "";
      try { host = new URL(rawUrl).hostname.toLowerCase(); } catch { return null; }
      if (host !== GROUNDING_REDIRECT_HOST) return null;
      try {
        const res = await fetch(rawUrl, {
          method: "GET",
          redirect: "manual",
          signal: AbortSignal.timeout(timeoutMs),
        });
        const location = res.headers.get("location");
        if (!location) return null;
        const resolved = new URL(location, rawUrl).toString();
        hint.productUrl = resolved;
        const title = typeof hint.title === "string" && hint.title.trim()
          ? hint.title.trim()
          : "Singapore Merchant Grounding Result";
        return { title, url: resolved } satisfies GroundingCitation;
      } catch {
        return null;
      }
    }),
  );
  return results.filter((c): c is GroundingCitation => c !== null);
}

function groundedOffers(
  hints: Array<Record<string, unknown>> | null,
  citations: GroundingCitation[],
): ProductOffer[] {
  if (!hints) return [];
  const offers: ProductOffer[] = [];
  for (const hint of hints) {
    const platform = hint.platform as SgPlatform;
    if (!PLATFORM_HOSTS[platform]) continue;
    const title = typeof hint.title === "string" ? hint.title.trim() : "";
    const price = Number(hint.observedPriceSgd);
    // null/missing shipping = not shown at the source: keep the offer, count S$0, and label it as unconfirmed.
    const shippingUnknown = hint.shippingFeeSgd === null || hint.shippingFeeSgd === undefined;
    const shipping = shippingUnknown ? 0 : Number(hint.shippingFeeSgd);
    const quantity = Number(hint.unitQuantity);
    const unitBase = hint.unitBase;
    const sourceUrl = typeof hint.productUrl === "string" ? hint.productUrl : "";
    let hostname = "";
    try { hostname = new URL(sourceUrl).hostname.toLowerCase(); } catch { /* discard invalid URL */ }
    const allowedHost = PLATFORM_HOSTS[platform].some((host) => hostname === host || hostname.endsWith(`.${host}`));
    const sourceCitation = citations.find((citation) => citation.url === sourceUrl);
    if (!allowedHost || !sourceCitation || !title || !Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(shipping) || shipping < 0 || !Number.isFinite(quantity) || quantity <= 0 ||
      (unitBase !== "ml" && unitBase !== "g" && unitBase !== "count")) continue;
    const landed = round2(price + shipping);
    const basis = unitBase === "ml" ? 1000 : unitBase === "g" ? 100 : 1;
    const unitPrice = round2(landed / (quantity / basis));
    const basisLabel = unitBase === "ml" ? "L" : unitBase === "g" ? "100g" : "item";
    offers.push({
      offerId: `grounded-${crypto.randomBytes(5).toString("hex")}`,
      platform, merchantName: platform, itemTitle: title, brand: "See retailer",
      headlinePriceSgd: round2(price), shippingFeeSgd: round2(shipping),
      gstOrServiceFeeSgd: 0, voucherDiscountSgd: 0, landedTotalSgd: landed,
      unitQuantity: quantity, unitLabel: typeof hint.unitLabel === "string" ? hint.unitLabel : `${quantity} ${unitBase}`,
      unitBase, normalizedPricePerBaseUnit: unitPrice,
      normalizedUnitDisplay: `S$${unitPrice.toFixed(2)} / ${basisLabel}`,
      normalizedUnitBasisLabel: `per ${basisLabel}`, deliveryDays: 0,
      deliveryLabel: shippingUnknown ? "Shipping fee not listed — confirm at retailer" : "Confirm delivery at retailer", ingredients: [], allergenFlags: [], trapsCaught: [],
      dataSource: "live_grounded", citations: [sourceCitation], productUrl: sourceUrl,
      verifiedStatus: "pending",
    });
  }
  return offers.slice(0, 5);
}

export async function runShopSearch(params: {
  sanitizedQuery: string;
  scenarioId?: string;
  safePreferences: SafePreferences;
  privacyAudit: PrivacySanitizationAudit;
}): Promise<ShopSearchResponse> {
  const tStart = Date.now();
  const preset = resolveScenarioPreset(params.scenarioId);
  const effectiveQuery = params.sanitizedQuery || preset?.query || SCENARIO_PRESETS[0].query;
  const scenarioId = preset?.id ?? null;
  const scenarioTitle = preset ? `${preset.title} — ${preset.subtitle}` : `Custom SG Search: ${effectiveQuery}`;

  const offers: ProductOffer[] = preset ? getScenarioOffers(preset.id) : [];

  let intentLatencyMs = 0;
  let groundingLatencyMs = 0;
  let activeGroundingModel: string = CONFIG.models.grounding;
  let normalizedIntent = `Compare ${effectiveQuery} across Singapore marketplaces under S$${params.safePreferences.maxBudgetSgd} avoiding [${params.safePreferences.allergies.join(", ") || "none"}].`;
  let dataSourceSummary: OfferDataSource = "verified_snapshot";
  let groundingNote = preset
    ? "Illustrative Singapore marketplace benchmark listings — deterministic Python cost, shrinkflation & allergen audit runs next."
    : hasLiveGeminiKey()
      ? "Live search results appear only when a retailer URL and price are grounded."
      : "Sample scenarios are available. Configure GEMINI_API_KEY for live custom search.";

  if (hasLiveGeminiKey() && !isGeminiQuotaCoolingDown()) {
    // Each call starts on the first key not in 429 cooldown and fails over to the next on quota errors.
    const generateContent = (req: Parameters<GoogleGenAI["models"]["generateContent"]>[0]) =>
      withGeminiKeyFailover((apiKey) => new GoogleGenAI({ apiKey }).models.generateContent(req));

    // Step 1: Fast intent extraction using gemini-4-hydrogen with low thinking (<1.2s)
    // Runs alongside grounding: the grounding prompt does not depend on it.
    const tIntent = Date.now();
    const intentTask = (async () => { try {
      const intentAbort = new AbortController();
      const intentTimer = setTimeout(() => intentAbort.abort(), CONFIG.searchIntentTimeoutMs);
      try {
        const intentRes = await withTimeout(
          generateContent({
            model: CONFIG.models.intent,
            contents: [
              "You are CartLah's fast Singapore shopping intent parser.",
              "Return a single concise sentence (<24 words) summarizing the target product, unit comparison basis, and allergen/fee traps to inspect.",
              `Query: ${effectiveQuery}`,
              `Tier-1 Cloud-Safe Constraints ONLY: ${JSON.stringify(params.safePreferences)}`,
            ].join("\n"),
            config: {
              maxOutputTokens: 512,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              abortSignal: intentAbort.signal,
            },
          }),
          CONFIG.searchIntentTimeoutMs,
          "gemini-4-hydrogen intent"
        );
        const text = (intentRes.text || "").trim().replace(/\s+/g, " ");
        if (text.length >= 10) {
          normalizedIntent = text.slice(0, 220);
        }
      } finally {
        clearTimeout(intentTimer);
      }
    } catch {
      // Non-fatal: deterministic normalizedIntent stays intact (quota cooldowns are tracked per key by withGeminiKeyFailover)
    }
    intentLatencyMs = Date.now() - tIntent;
    })();

    // Step 2: Bot-proof SG discovery via Google Search Grounding ONLY for custom queries.
    // Preset benchmark scenarios already have deterministic 4-platform listings, avoiding wasted 30s grounding calls & quota burn.
    if (!preset && !isGeminiQuotaCoolingDown()) {
      const tGround = Date.now();
      const groundingPrompt = [
        `Search Singapore retail prices (SGD) across ${PLATFORM_LIST_TEXT} (Taobao: shipping to Singapore) for:`,
        effectiveQuery,
        `Cloud-safe constraints (context only; do NOT drop offers for being over budget — budget and allergens are checked later): allergies=${JSON.stringify(params.safePreferences.allergies)}, maxBudgetSgd=${params.safePreferences.maxBudgetSgd}.`,
        `Return ONLY a JSON array of up to 8 retailer offers from the marketplaces that actually sell this product. Each object must contain platform (${SG_PLATFORMS.map((p) => `'${p}'`).join("|")}), title, observedPriceSgd, shippingFeeSgd, unitQuantity, unitBase ('ml'|'g'|'count'), unitLabel, productUrl.`,
        "Only return comparable offers for the same product measured in the same unit family. Normalize litres to ml and kilograms to g; never compare volume (ml), weight (g), and item count with one another.",
        "productUrl must be the grounding source URL for that offer. observedPriceSgd must be explicitly visible in a Google Search grounding source. If the shipping fee is not shown, set shippingFeeSgd to null. Never guess fees, pack size, or URL. Omit offers without a visible price.",
      ].join("\n");

      const groundingModelsToTry =
        CONFIG.models.grounding === CONFIG.models.intent
          ? [CONFIG.models.grounding]
          : [CONFIG.models.grounding, CONFIG.models.intent];

      // Gemini 4 neon grounding often runs past 30s. Hedge: if it has not answered after
      // CONFIG.groundingHedgeDelayMs, start the fast model too and take whichever returns
      // parseable JSON first (the primary wins ties). Both share one overall deadline.
      let groundRes: unknown = null;
      let lastGroundError = "timeout";
      const deadlineAt = tGround + CONFIG.searchGroundingTimeoutMs;
      const aborts: AbortController[] = [];
      const errors: string[] = [];
      let fallbackRes: { model: string; res: unknown } | null = null;
      let releaseHedge = () => {};
      const hedgeGate = new Promise<void>((r) => { releaseHedge = r; });

      const attempt = async (candidateModel: string, startDelayMs: number) => {
        if (startDelayMs > 0) {
          // Start the hedge after the delay, or at once if the primary has already failed.
          let hedgeTimer: ReturnType<typeof setTimeout> | undefined;
          await Promise.race([hedgeGate, new Promise((r) => { hedgeTimer = setTimeout(r, startDelayMs); })]);
          clearTimeout(hedgeTimer);
          if (groundRes) throw new Error("superseded");
        }
        const remainingMs = deadlineAt - Date.now();
        if (remainingMs < 1500) throw new Error(`${candidateModel} timed out before start`);
        const abort = new AbortController();
        aborts.push(abort);
        const timer = setTimeout(() => abort.abort(), remainingMs);
        try {
          const res = await withTimeout(
            generateContent({
              model: candidateModel,
              contents: groundingPrompt,
              config: {
                tools: [{ googleSearch: {} }],
                // Gemini 4 spends part of the output budget on thinking; 4096 leaves ample room for grounded JSON.
                maxOutputTokens: 4096,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                abortSignal: abort.signal,
              },
            }),
            remainingMs,
            `${candidateModel} Google Search Grounding`
          );
          if (!tryParseJsonArray((res as { text?: string }).text || "")) {
            fallbackRes ??= { model: candidateModel, res };
            throw new Error(`${candidateModel} returned no JSON offers`);
          }
          return { model: candidateModel, res };
        } catch (err) {
          errors.push(summarizeGeminiError(err));
          if (startDelayMs === 0) releaseHedge();
          throw err;
        } finally {
          clearTimeout(timer);
        }
      };

      try {
        const winner = await Promise.any(
          groundingModelsToTry.map((m, i) => attempt(m, i === 0 ? 0 : CONFIG.groundingHedgeDelayMs))
        );
        groundRes = winner.res;
        activeGroundingModel = winner.model;
      } catch {
        releaseHedge();
        const fb = fallbackRes as { model: string; res: unknown } | null;
        if (fb) {
          groundRes = fb.res;
          activeGroundingModel = fb.model;
        } else {
          // A quota error here means every key already failed over and is in cooldown.
          lastGroundError = errors.find((e) => /quota|unauthorized/i.test(e)) ?? errors[0] ?? lastGroundError;
        }
      } finally {
        releaseHedge();
        for (const a of aborts) a.abort();
      }

      if (groundRes) {
        const citations = extractGroundingCitations(groundRes);
        const groundText = (groundRes as { text?: string }).text || "";
        const parsedHints = tryParseJsonArray(groundText);
        for (const citation of await resolveGroundingRedirects(parsedHints, CONFIG.groundingRedirectTimeoutMs)) {
          if (!citations.some((c) => c.url === citation.url)) citations.push(citation);
        }

        if (citations.length > 0) {
          const live = groundedOffers(parsedHints, citations);
          await attachListingImages(live);
          offers.push(...live);
          if (offers.length > 0) {
            dataSourceSummary = "live_grounded";
            groundingNote = `${offers.length} grounded Singapore retailer lead(s) found via Gemini 4 Search Grounding. Confirm stock, allergens, and final checkout total on the retailer site.`;
          } else {
            groundingNote = "Search returned citations without complete price & pack fields on a supported SG retailer. Try a specific brand + pack size.";
          }
        } else {
          groundingNote = "No grounded Singapore retailer listing matched that query. Try a more specific product + size (e.g. 'Oatside Barista 1L').";
        }
      } else {
        groundingNote = `Live search unavailable (${lastGroundError}). No prices were invented.`;
      }
      groundingLatencyMs = Date.now() - tGround;
      await intentTask;
    } else if (preset) {
      await intentTask;
      groundingNote = `${normalizedIntent} (Sample scenario listings · auditing full landed cost & ingredients next.)`;
    } else {
      await intentTask;
    }
  } else if (hasLiveGeminiKey() && isGeminiQuotaCoolingDown() && !preset) {
    groundingNote = "Live search temporarily cooling down after Gemini API quota limit (HTTP 429). Try a sample scenario or retry in a moment.";
  }

  return {
    searchId: `srch_${crypto.randomBytes(6).toString("hex")}`,
    query: effectiveQuery,
    scenarioId,
    scenarioTitle,
    offers,
    scenarios: SCENARIO_PRESETS,
    privacyAudit: params.privacyAudit,
    pipeline: {
      intentModel: CONFIG.models.intent,
      groundingModel: activeGroundingModel,
      intentLatencyMs,
      groundingLatencyMs,
      totalLatencyMs: Date.now() - tStart,
      normalizedIntent,
      dataSourceSummary,
      groundingNote,
    },
    timestamp: new Date().toISOString(),
  };
}
