import crypto from "node:crypto";
import { CONFIG } from "./config.js";
import { sanitizeWebMCPAuditLog } from "./privacy.js";
import type {
  AP2CompleteRequest,
  AP2CompleteResponse,
  AP2Mandate,
  AP2MandateRequest,
} from "../shared/types.js";

interface StoredMandate {
  mandate: AP2Mandate;
  expiresAtMs: number;
  used: boolean;
  usedAt?: string;
}

const mandateStore = new Map<string, StoredMandate>();

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function sha256Hex(payload: string): string {
  return crypto.createHash("sha256").update(payload, "utf8").digest("hex");
}

function hmacSha256Hex(payload: string): string {
  return crypto.createHmac("sha256", CONFIG.ap2Secret).update(payload, "utf8").digest("hex");
}

function canonicalMandatePayload(m: Omit<AP2Mandate, "signature">): string {
  return [
    m.protocol,
    m.mandateId,
    m.offerId,
    m.platform,
    m.merchantName,
    m.itemTitle,
    m.unitLabel,
    m.currency,
    m.lockedTotalSgd.toFixed(2),
    m.itemsHash,
    m.nonce,
    m.issuedAt,
    m.expiresAt,
  ].join("|");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length || a.length === 0) return false;
  try {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function pruneExpiredMandates(): void {
  const cutoff = Date.now() - 15 * 60 * 1000;
  for (const [id, record] of mandateStore.entries()) {
    if (record.expiresAtMs < cutoff) {
      mandateStore.delete(id);
    }
  }
}

export function createAp2Mandate(req: AP2MandateRequest): AP2Mandate {
  pruneExpiredMandates();

  const nowMs = Date.now();
  const ttlSeconds = CONFIG.ap2MandateTtlSeconds;
  const expiresAtMs = nowMs + ttlSeconds * 1000;

  const mandateId = `ap2_mnd_${crypto.randomBytes(6).toString("hex")}`;
  const nonce = crypto.randomBytes(16).toString("hex");
  const lockedTotalSgd = round2(req.lockedTotalSgd);

  const itemsCanonical = JSON.stringify({
    offerId: req.offerId,
    platform: req.platform,
    merchantName: req.merchantName,
    itemTitle: req.itemTitle,
    unitLabel: req.unitLabel,
    headlinePriceSgd: round2(req.headlinePriceSgd),
    shippingFeeSgd: round2(req.shippingFeeSgd),
    voucherDiscountSgd: round2(req.voucherDiscountSgd),
    lockedTotalSgd,
    currency: "SGD",
  });
  const itemsHash = sha256Hex(itemsCanonical);

  const unsignedMandate: Omit<AP2Mandate, "signature"> = {
    mandateId,
    protocol: "AP2-v1-CartLah",
    offerId: req.offerId,
    platform: req.platform,
    merchantName: req.merchantName,
    itemTitle: req.itemTitle,
    unitLabel: req.unitLabel,
    currency: "SGD",
    lockedTotalSgd,
    itemsHash,
    nonce,
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(expiresAtMs).toISOString(),
    ttlSeconds,
    algorithm: "HMAC-SHA256",
    ...(req.verificationId ? { verificationId: req.verificationId } : {}),
  };

  const signature = hmacSha256Hex(canonicalMandatePayload(unsignedMandate));
  const mandate: AP2Mandate = { ...unsignedMandate, signature };

  mandateStore.set(mandateId, {
    mandate,
    expiresAtMs,
    used: false,
  });

  return mandate;
}

export function completeAp2Mandate(req: AP2CompleteRequest): {
  httpStatus: number;
  body: AP2CompleteResponse;
} {
  const nowIso = new Date().toISOString();
  const stored = mandateStore.get(req.mandateId);

  if (!stored) {
    return {
      httpStatus: 404,
      body: {
        ok: false,
        error: "AP2_MANDATE_NOT_FOUND",
        verdict: "PAYMENT_BLOCKED",
        mandateId: req.mandateId,
        reason: "AP2 mandate not found or already purged from memory.",
        timestamp: nowIso,
      },
    };
  }

  const { mandate } = stored;

  // 1. Verify HMAC-SHA256 signature
  const { signature: expectedSig, ...unsigned } = mandate;
  const recomputedSig = hmacSha256Hex(canonicalMandatePayload(unsigned));
  if (
    !timingSafeHexEqual(req.signature, expectedSig) ||
    !timingSafeHexEqual(req.signature, recomputedSig)
  ) {
    return {
      httpStatus: 401,
      body: {
        ok: false,
        error: "AP2_INVALID_SIGNATURE",
        verdict: "PAYMENT_BLOCKED",
        mandateId: mandate.mandateId,
        reason: "AP2 HMAC-SHA256 signature verification failed.",
        timestamp: nowIso,
      },
    };
  }

  // 2. Verify expiry (<= 5 minutes)
  if (Date.now() > stored.expiresAtMs) {
    return {
      httpStatus: 410,
      body: {
        ok: false,
        error: "AP2_MANDATE_EXPIRED",
        verdict: "PAYMENT_BLOCKED",
        mandateId: mandate.mandateId,
        reason: "AP2 mandate expired after its 5-minute signing window. Re-verify cart to issue a fresh mandate.",
        timestamp: nowIso,
      },
    };
  }

  // 3. Verify single-use nonce (reject replays after genuine completion or wrong nonce)
  if (stored.used || !timingSafeHexEqual(req.nonce, mandate.nonce)) {
    return {
      httpStatus: 409,
      body: {
        ok: false,
        error: "AP2_NONCE_REPLAY_DETECTED",
        verdict: "PAYMENT_BLOCKED",
        mandateId: mandate.mandateId,
        reason: stored.used
          ? "AP2 single-use nonce was already consumed by a completed payment. Replay blocked."
          : "AP2 nonce mismatch. Payment rejected.",
        timestamp: nowIso,
      },
    };
  }

  // 4. Cryptographic price-lock verification (reject any drift >= S$0.01 with HTTP 409 Conflict)
  // Note: Do NOT burn the single-use nonce on a blocked tamper attempt so the user can proceed
  // with the legitimate unmodified checkout immediately after testing the tamper defense.
  const presentedTotalSgd = round2(req.presentedTotalSgd);
  const lockedTotalSgd = round2(mandate.lockedTotalSgd);
  const deltaSgd = round2(presentedTotalSgd - lockedTotalSgd);

  if (Math.abs(deltaSgd) >= 0.01) {
    const sign = deltaSgd > 0 ? "+" : "-";
    return {
      httpStatus: 409,
      body: {
        ok: false,
        error: "AP2_PRICE_TAMPER_DETECTED",
        verdict: "PAYMENT_BLOCKED",
        mandateId: mandate.mandateId,
        currency: "SGD",
        lockedTotalSgd,
        presentedTotalSgd,
        deltaSgd,
        reason: `Merchant checkout presented S$${presentedTotalSgd.toFixed(2)} (${sign}S$${Math.abs(deltaSgd).toFixed(2)} drift) against cryptographically locked AP2 mandate S$${lockedTotalSgd.toFixed(2)}. Payment automatically aborted.`,
        timestamp: nowIso,
      },
    };
  }

  // 5. Validate demo token presence. This does not authorize or capture a real payment.
  const token = (req.paymentToken || "").trim();
  if (token.length < 4) {
    return {
      httpStatus: 400,
      body: {
        ok: false,
        error: "AP2_INVALID_PAYMENT_TOKEN",
        verdict: "PAYMENT_BLOCKED",
        mandateId: mandate.mandateId,
        reason: "Missing or malformed Google Pay TEST / Test Wallet payment token.",
        timestamp: nowIso,
      },
    };
  }

  // 6. Consume single-use nonce & mint a signed test checkout record.
  stored.used = true;
  stored.usedAt = nowIso;

  const receiptId = `ap2_rcpt_${crypto.randomBytes(6).toString("hex")}`;
  const paymentTokenPreview =
    token.length > 14 ? `${token.slice(0, 8)}…${token.slice(-4)}` : `${token.slice(0, 4)}…`;

  const receiptCanonical = [
    "AP2-RECEIPT-v1",
    receiptId,
    mandate.mandateId,
    mandate.platform,
    mandate.itemsHash,
    lockedTotalSgd.toFixed(2),
    "SGD",
    req.paymentMethod,
    nowIso,
  ].join("|");
  const receiptSignature = hmacSha256Hex(receiptCanonical);

  const safeAuditLog = sanitizeWebMCPAuditLog(req.webmcpAuditLog);

  return {
    httpStatus: 200,
    body: {
      ok: true,
      verdict: "DEMO_CHECKOUT_VERIFIED",
      receiptId,
      mandateId: mandate.mandateId,
      platform: mandate.platform,
      merchantName: mandate.merchantName,
      itemTitle: mandate.itemTitle,
      currency: "SGD",
      simulatedTotalSgd: lockedTotalSgd,
      itemsHash: mandate.itemsHash,
      paymentMethod: req.paymentMethod,
      paymentTokenPreview,
      receiptSignature,
      algorithm: "HMAC-SHA256",
      webmcpMode: req.webmcpMode === "webmcp_native" ? "webmcp_native" : "webmcp_browser_shim",
      webmcpAuditLog: safeAuditLog,
      ucpManifestUrl: "/.well-known/ucp",
      timestamp: nowIso,
    },
  };
}
