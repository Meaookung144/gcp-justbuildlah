import { CONFIG, hasLiveGeminiKey } from "./config.js";
import type { UCPManifest } from "../shared/types.js";
import { SG_PLATFORMS } from "../shared/types.js";

export function buildUcpManifest(): UCPManifest {
  return {
    protocol: "UCP",
    version: "2026-01",
    service: {
      name: "CartLah",
      tagline: "Singapore shopping comparison and test checkout prototype",
      region: CONFIG.region,
      country: "SG",
      currency: "SGD",
    },
    supportedPlatforms: [...SG_PLATFORMS],
    capabilities: {
      discovery: {
        groundedSearch: hasLiveGeminiKey(),
        botProofNoScraping: true,
        models: [CONFIG.models.intent, CONFIG.models.grounding],
      },
      verification: {
        managedAgentsSandbox: hasLiveGeminiKey(),
        agentId: CONFIG.models.sandboxAgent,
        deterministicFallback: true,
        checks: [
          "landed_sgd_recalculation",
          "unit_price_normalization",
          "shrinkflation_ratio_detection",
          "allergen_ingredient_scan",
          "hidden_shipping_and_gst_audit",
        ],
      },
      ap2Mandate: {
        enabled: true,
        signingAlgorithm: "HMAC-SHA256",
        mandateTtlSeconds: CONFIG.ap2MandateTtlSeconds,
        singleUseNonce: true,
        tamperRejectionHttpStatus: 409,
        toleranceSgd: 0.01,
      },
      webmcp: {
        enabled: true,
        incognitoShimFallback: true,
        leastPrivilegePiiBoundary: "device_local_only",
        toolNames: [
          "cartlah_fill_sg_checkout_form",
          "cartlah_autofill_checkout_field",
          "cartlah_verify_checkout_total",
        ],
      },
      payments: {
        googlePay: {
          environment: "TEST",
          currencyCode: "SGD",
          countryCode: "SG",
          incognitoTestWalletFallback: true,
        },
      },
    },
    endpoints: {
      health: "/api/health",
      ucp: "/.well-known/ucp",
      search: "/api/shop/search",
      verify: "/api/shop/verify",
      ap2Mandate: "/api/ap2/mandate",
      ap2Complete: "/api/ap2/complete",
    },
  };
}
