import fs from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { z } from "zod";
import { CONFIG, hasLiveGeminiKey } from "./config.js";
import { sanitizeForCloud, sanitizeWebMCPAuditLog } from "./privacy.js";
import { runShopSearch } from "./geminiSearch.js";
import { runStreamingVerification } from "./verifier.js";
import { completeAp2Mandate, createAp2Mandate } from "./ap2.js";
import { buildUcpManifest } from "./ucp.js";
import { getScenarioOffers, resolveScenarioPreset } from "./scenarios.js";
import { getHistory, historyEnabled, historyOwner, listHistory, saveHistory } from "./history.js";
import type { HealthResponse, ProductOffer, VerificationEvent } from "../shared/types.js";
import { SG_PLATFORMS } from "../shared/types.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

// Send visitors on the old *.run.app URL (or any other host) to the canonical domain.
// Only active when CANONICAL_HOST is set (Cloud Run deploy); health checks are left alone.
if (CONFIG.canonicalHost) {
  app.use((req: Request, res: Response, next: NextFunction) => {
    const isHealth = req.path === "/healthz" || req.path === "/api/health";
    if (isHealth || req.hostname === CONFIG.canonicalHost) {
      next();
      return;
    }
    res.redirect(301, `https://${CONFIG.canonicalHost}${req.originalUrl}`);
  });
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Lightweight per-IP rate limiter to protect $50 Gemini credit budget on public Cloud Run URL
const rateBucket = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 120;

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    next();
    return;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      ok: false,
      error: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests from this IP; please retry shortly.",
    });
    return;
  }
  entry.count++;
  next();
}

const SgPlatformSchema = z.enum(SG_PLATFORMS);

const SearchRequestSchema = z
  .object({
    query: z.string().max(400).optional().default(""),
    scenarioId: z.string().max(64).optional(),
    safePreferences: z.record(z.unknown()).optional(),
  })
  .passthrough();

const ProductOfferSchema = z
  .object({
    offerId: z.string().min(1),
    platform: SgPlatformSchema,
    merchantName: z.string().min(1),
    itemTitle: z.string().min(1),
    brand: z.string().default("Brand"),
    headlinePriceSgd: z.number().nonnegative(),
    shippingFeeSgd: z.number().nonnegative(),
    gstOrServiceFeeSgd: z.number().nonnegative().optional().default(0),
    voucherDiscountSgd: z.number().nonnegative().optional().default(0),
    landedTotalSgd: z.number().nonnegative(),
    unitQuantity: z.number().positive(),
    unitLabel: z.string().min(1),
    unitBase: z.enum(["ml", "g", "count"]).default("ml"),
    normalizedPricePerBaseUnit: z.number().nonnegative(),
    normalizedUnitDisplay: z.string(),
    normalizedUnitBasisLabel: z.string().optional().default("per L"),
    deliveryDays: z.number().int().nonnegative().default(2),
    deliveryLabel: z.string().optional().default("2–3 days SG"),
    ingredients: z.array(z.string()).default([]),
    allergenFlags: z.array(z.string()).optional().default([]),
    trapsCaught: z.array(z.any()).optional().default([]),
    dataSource: z.enum(["live_grounded", "verified_snapshot"]).default("verified_snapshot"),
    citations: z.array(z.any()).optional().default([]),
    productUrl: z.string().optional().default("https://www.amazon.sg"),
    verifiedStatus: z
      .enum(["pending", "winner", "flagged", "disqualified"])
      .optional()
      .default("pending"),
  })
  .passthrough();

const VerifyRequestSchema = z
  .object({
    searchId: z.string().optional(),
    query: z.string().max(400).optional().default(""),
    scenarioId: z.string().nullable().optional(),
    offers: z.array(ProductOfferSchema).min(1).max(12).optional(),
    safePreferences: z.record(z.unknown()).optional(),
  })
  .passthrough();

const Ap2MandateRequestSchema = z.object({
  offerId: z.string().min(1).max(120),
  platform: SgPlatformSchema,
  merchantName: z.string().min(1).max(120),
  itemTitle: z.string().min(1).max(240),
  unitLabel: z.string().min(1).max(80),
  lockedTotalSgd: z.number().positive().max(10000),
  headlinePriceSgd: z.number().nonnegative().max(10000),
  shippingFeeSgd: z.number().nonnegative().max(1000),
  voucherDiscountSgd: z.number().nonnegative().max(1000).default(0),
  verificationId: z.string().max(80).optional(),
});

const Ap2CompleteRequestSchema = z.object({
  mandateId: z.string().min(1).max(120),
  signature: z.string().min(16).max(256),
  nonce: z.string().min(8).max(128),
  presentedTotalSgd: z.number().nonnegative().max(10000),
  paymentMethod: z.enum(["google_pay_test", "incognito_test_wallet"]),
  paymentToken: z.string().min(4).max(2048),
  webmcpMode: z.enum(["webmcp_native", "webmcp_browser_shim"]).optional(),
  webmcpAuditLog: z.array(z.unknown()).max(20).optional(),
});

// 1. Health endpoints: /api/health (public Cloud Run — GFE reserves /healthz externally) & /healthz (container-internal)
function buildHealthResponse(): HealthResponse {
  return {
    ok: true,
    service: "cartlah",
    region: CONFIG.region,
    models: {
      intent: CONFIG.models.intent,
      grounding: CONFIG.models.grounding,
      sandboxAgent: CONFIG.models.sandboxAgent,
    },
    liveGeminiConfigured: hasLiveGeminiKey(),
    uptimeSec: Math.floor((Date.now() - CONFIG.startedAtMs) / 1000),
    timestamp: new Date().toISOString(),
  };
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json(buildHealthResponse());
});

app.get("/healthz", (_req: Request, res: Response) => {
  res.status(200).json(buildHealthResponse());
});

const HistorySaveSchema = z.object({
  id: z.string().uuid().optional(),
  query: z.string().min(1).max(400),
  scenarioId: z.string().max(64).optional(),
  snapshot: z.object({
    searchResult: z.record(z.unknown()),
    offers: z.array(z.record(z.unknown())).max(12),
    trace: z.record(z.unknown()),
  }),
});

app.get("/api/history", apiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  if (!historyEnabled) { res.status(503).json({ error: "HISTORY_NOT_CONFIGURED" }); return; }
  const owner = historyOwner(req);
  if (!owner) { res.status(400).json({ error: "INVALID_CHAT_OWNER" }); return; }
  try { res.json(await listHistory(owner)); } catch (err) { next(err); }
});

app.get("/api/history/:id", apiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  if (!historyEnabled) { res.status(503).json({ error: "HISTORY_NOT_CONFIGURED" }); return; }
  const owner = historyOwner(req);
  const id = String(req.params.id);
  if (!owner || !z.string().uuid().safeParse(id).success) { res.status(400).json({ error: "INVALID_HISTORY_REQUEST" }); return; }
  try {
    const item = await getHistory(owner, id);
    if (!item) { res.status(404).json({ error: "HISTORY_NOT_FOUND" }); return; }
    res.json(item);
  } catch (err) { next(err); }
});

app.post("/api/history", apiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  if (!historyEnabled) { res.status(503).json({ error: "HISTORY_NOT_CONFIGURED" }); return; }
  const owner = historyOwner(req);
  const parsed = HistorySaveSchema.safeParse(req.body);
  if (!owner || !parsed.success) { res.status(400).json({ error: "INVALID_HISTORY_REQUEST" }); return; }
  try {
    const id = await saveHistory(owner, parsed.data);
    res.status(201).json({ id });
  } catch (err) { next(err); }
});

// 2. GET /.well-known/ucp
app.get("/.well-known/ucp", (_req: Request, res: Response) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).json(buildUcpManifest());
});

// 3. POST /api/shop/search
app.post("/api/shop/search", apiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = SearchRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: "INVALID_SEARCH_REQUEST",
        issues: parsed.error.issues,
      });
      return;
    }

    const preset = resolveScenarioPreset(parsed.data.scenarioId);
    const { sanitizedQuery, safePreferences, audit } = sanitizeForCloud(
      (req.body ?? {}) as Record<string, unknown>,
      preset?.defaultSafePreferences
    );

    const result = await runShopSearch({
      sanitizedQuery,
      scenarioId: parsed.data.scenarioId,
      safePreferences,
      privacyAudit: audit,
    });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

// 4. POST /api/shop/verify (SSE text/event-stream)
app.post("/api/shop/verify", apiRateLimiter, async (req: Request, res: Response) => {
  const parsed = VerifyRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: "INVALID_VERIFY_REQUEST",
      issues: parsed.error.issues,
    });
    return;
  }

  const preset = resolveScenarioPreset(parsed.data.scenarioId ?? undefined);
  const { safePreferences } = sanitizeForCloud(
    (req.body ?? {}) as Record<string, unknown>,
    preset?.defaultSafePreferences
  );

  const offers: ProductOffer[] =
    parsed.data.offers && parsed.data.offers.length > 0
      ? (parsed.data.offers as unknown as ProductOffer[])
      : getScenarioOffers(preset?.id ?? "pantry-restock");

  res.status(200);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  let closed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      closed = true;
    }
  });

  const emit = (event: VerificationEvent) => {
    if (closed || res.writableEnded) return;
    res.write(`event: ${event.type}\n`);
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  try {
    await runStreamingVerification({
      offers,
      safePreferences,
      emit,
    });
  } catch (err) {
    emit({
      type: "stderr",
      mode: "deterministic_fallback",
      line: err instanceof Error ? err.message : "Verification stream error",
      timestamp: new Date().toISOString(),
    });
    emit({
      type: "done",
      mode: "deterministic_fallback",
      message: "Stream terminated with error.",
      timestamp: new Date().toISOString(),
    });
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
});

// 5. POST /api/ap2/mandate
app.post("/api/ap2/mandate", apiRateLimiter, (req: Request, res: Response) => {
  const parsed = Ap2MandateRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: "INVALID_MANDATE_REQUEST",
      issues: parsed.error.issues,
    });
    return;
  }

  const mandate = createAp2Mandate(parsed.data);
  res.status(200).json(mandate);
});

// 6. POST /api/ap2/complete
app.post("/api/ap2/complete", apiRateLimiter, (req: Request, res: Response) => {
  const parsed = Ap2CompleteRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: "INVALID_AP2_COMPLETE_REQUEST",
      issues: parsed.error.issues,
    });
    return;
  }

  const outcome = completeAp2Mandate({
    ...parsed.data,
    webmcpAuditLog: sanitizeWebMCPAuditLog(parsed.data.webmcpAuditLog),
  });
  res.status(outcome.httpStatus).json(outcome.body);
});

// Static SPA hosting for production Cloud Run single-container deployment (dist/client)
const clientDistDir = path.resolve(process.cwd(), "dist/client");
const clientIndexHtml = path.join(clientDistDir, "index.html");

if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir, { index: false }));
  app.get("/{*splat}", (req: Request, res: Response, next: NextFunction) => {
    if (
      req.path.startsWith("/api/") ||
      req.path === "/healthz" ||
      req.path.startsWith("/.well-known/")
    ) {
      next();
      return;
    }
    res.sendFile(clientIndexHtml);
  });
}

// Clean JSON 404 for unmatched API routes
app.use((req: Request, res: Response) => {
  res.status(404).json({
    ok: false,
    error: "NOT_FOUND",
    path: req.path,
  });
});

// Clean error handler (never expose secrets or raw stack traces)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("[CartLah Server Error]", message);
  if (!res.headersSent) {
    res.status(500).json({
      ok: false,
      error: "INTERNAL_SERVER_ERROR",
      message: "CartLah encountered an unexpected error. Please retry.",
    });
  }
});

app.listen(CONFIG.port, "0.0.0.0", () => {
  console.log(
    `[CartLah] listening on http://0.0.0.0:${CONFIG.port} (env=${CONFIG.nodeEnv}, region=${CONFIG.region}, liveGemini=${hasLiveGeminiKey()})`
  );
});
