#!/usr/bin/env node
/**
 * CartLah — Zero-Dependency Node 22 E2E Verification Suite
 * Supports configurable BASE_URL or PORT:
 *   BASE_URL=http://127.0.0.1:8080 npm run verify:e2e
 *   PORT=18080 npm run verify:e2e
 * Uses only Node 22 built-in fetch + node:assert/strict.
 */

import assert from "node:assert/strict";

const DEFAULT_PORT = (process.env.PORT || "8080").trim();
const BASE_URL = (process.env.BASE_URL || `http://127.0.0.1:${DEFAULT_PORT}`).replace(/\/+$/, "");
const IS_EXTERNAL_CLOUD_RUN = /\.run\.app$|(^|\.)cloud\.run$/i.test(new URL(BASE_URL).hostname);

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    passed++;
    const suffix = detail ? ` — ${detail}` : "";
    console.log(`PASS [${Date.now() - t0}ms] ${name}${suffix}`);
  } catch (err) {
    failed++;
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`FAIL [${Date.now() - t0}ms] ${name}\n  -> ${msg}`);
  }
}

async function fetchJson(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Expected JSON from ${path} (HTTP ${res.status}), got: ${text.slice(0, 200)}`);
  }
  return { status: res.status, headers: res.headers, json };
}

async function readSseStream(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(body),
  });

  assert.equal(res.status, 200, `Expected HTTP 200 from SSE ${path}, got ${res.status}`);
  const contentType = res.headers.get("content-type") || "";
  assert.ok(
    contentType.includes("text/event-stream"),
    `Expected text/event-stream content-type, got: ${contentType}`
  );
  assert.ok(res.body, "SSE response body was null");

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  const events = [];

  const parseBlock = (block) => {
    let eventName = null;
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length === 0) return;
    const raw = dataLines.join("\n").trim();
    if (!raw || raw === "[DONE]") return;
    const parsed = JSON.parse(raw);
    events.push({ eventName: eventName || parsed.type, data: parsed });
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIdx = buffer.search(/\r?\n\r?\n/);
    while (sepIdx !== -1) {
      const block = buffer.slice(0, sepIdx);
      const sepMatch = buffer.slice(sepIdx).match(/^\r?\n\r?\n/);
      buffer = buffer.slice(sepIdx + (sepMatch ? sepMatch[0].length : 2));
      if (block.trim()) parseBlock(block);
      sepIdx = buffer.search(/\r?\n\r?\n/);
    }
  }
  if (buffer.trim()) parseBlock(buffer);

  return events;
}

async function main() {
  console.log(`\nCartLah E2E Verification Suite -> ${BASE_URL}\n${"=".repeat(68)}`);

  let serverHasLiveGemini = false;
  const scenarioSearches = new Map();
  let pantryWinner = null;
  let pantryVerificationId = null;
  let activeMandate = null;

  // 1. GET /api/health & /healthz
  await runTest("1. GET /api/health & /healthz return CartLah runtime metadata", async () => {
    const { status, json } = await fetchJson("/api/health");
    assert.equal(status, 200);
    assert.equal(json.ok, true);
    assert.equal(json.service, "cartlah");
    assert.ok(typeof json.region === "string" && json.region.length > 0);
    assert.ok(json.models?.intent && json.models?.grounding && json.models?.sandboxAgent);
    assert.equal(typeof json.liveGeminiConfigured, "boolean");
    assert.ok(typeof json.uptimeSec === "number" && json.uptimeSec >= 0);
    assert.ok(!Number.isNaN(Date.parse(json.timestamp)), "Invalid ISO timestamp");
    serverHasLiveGemini = json.liveGeminiConfigured;

    const hzRes = await fetch(`${BASE_URL}/healthz`);
    if (IS_EXTERNAL_CLOUD_RUN && hzRes.status === 404) {
      // Google Front End intercepts /healthz externally on *.run.app; /api/health is public
      return `region=${json.region}, liveGemini=${serverHasLiveGemini} (GFE reserves /healthz on *.run.app)`;
    }
    assert.equal(hzRes.status, 200, `Expected 200 from /healthz, got ${hzRes.status}`);
    const hzJson = await hzRes.json();
    assert.equal(hzJson.ok, true);
    assert.equal(hzJson.service, "cartlah");
    return `region=${json.region}, liveGemini=${serverHasLiveGemini}, models=${json.models.intent}/${json.models.grounding}`;
  });

  // 2. GET /.well-known/ucp
  await runTest("2. GET /.well-known/ucp returns valid UCP 2026-01 manifest + WebMCP tools", async () => {
    const { status, json } = await fetchJson("/.well-known/ucp");
    assert.equal(status, 200);
    assert.equal(json.protocol, "UCP");
    assert.equal(json.version, "2026-01");
    assert.equal(json.service?.name, "CartLah");
    assert.equal(json.service?.country, "SG");
    assert.equal(json.service?.currency, "SGD");
    assert.equal(json.endpoints?.health, "/api/health");
    assert.equal(json.endpoints?.ucp, "/.well-known/ucp");
    assert.equal(json.endpoints?.search, "/api/shop/search");
    assert.equal(json.endpoints?.verify, "/api/shop/verify");
    assert.equal(json.endpoints?.ap2Mandate, "/api/ap2/mandate");
    assert.equal(json.endpoints?.ap2Complete, "/api/ap2/complete");
    assert.ok(Array.isArray(json.supportedPlatforms) && json.supportedPlatforms.length >= 4);
    for (const corePlatform of ["Shopee SG", "Lazada SG", "FairPrice", "Amazon SG"]) {
      assert.ok(
        json.supportedPlatforms.includes(corePlatform),
        `Missing core platform ${corePlatform} in /.well-known/ucp`
      );
    }
    assert.equal(json.capabilities?.ap2Mandate?.signingAlgorithm, "HMAC-SHA256");
    assert.equal(json.capabilities?.ap2Mandate?.tamperRejectionHttpStatus, 409);
    assert.equal(json.capabilities?.ap2Mandate?.mandateTtlSeconds, 300);
    assert.equal(json.capabilities?.ap2Mandate?.singleUseNonce, true);
    assert.equal(json.capabilities?.payments?.googlePay?.environment, "TEST");
    assert.equal(json.capabilities?.payments?.googlePay?.currencyCode, "SGD");
    assert.equal(json.capabilities?.payments?.googlePay?.countryCode, "SG");
    const tools = json.capabilities?.webmcp?.toolNames || [];
    assert.ok(tools.includes("cartlah_fill_sg_checkout_form"), "Missing fill form WebMCP tool");
    assert.ok(tools.includes("cartlah_autofill_checkout_field"), "Missing autofill field WebMCP tool");
    assert.ok(tools.includes("cartlah_verify_checkout_total"), "Missing verify total WebMCP tool");
    return `${tools.length} WebMCP tools, AP2 HMAC-SHA256 (300s TTL, HTTP 409 tamper)`;
  });

  // 3. Static SPA & public brand assets + JSON 404 on unknown API route
  await runTest("3. Static SPA & assets (/, /cartlah-mark.svg, /google-g.png) + API 404 JSON", async () => {
    const api404 = await fetchJson("/api/nonexistent-e2e-probe");
    assert.equal(api404.status, 404);
    assert.equal(api404.json.ok, false);
    assert.equal(api404.json.error, "NOT_FOUND");

    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200, `Expected GET / -> 200 (ensure 'npm run build' ran so dist/client exists), got ${rootRes.status}`);
    const rootCt = rootRes.headers.get("content-type") || "";
    assert.ok(rootCt.includes("text/html"), `Expected text/html from GET /, got ${rootCt}`);
    const rootHtml = await rootRes.text();
    assert.ok(rootHtml.includes('id="root"'), "Expected SPA root mount element in GET / HTML");

    const svgRes = await fetch(`${BASE_URL}/cartlah-mark.svg`);
    assert.equal(svgRes.status, 200, `Expected GET /cartlah-mark.svg -> 200, got ${svgRes.status}`);
    const svgCt = svgRes.headers.get("content-type") || "";
    assert.ok(svgCt.includes("svg"), `Expected image/svg+xml content-type, got ${svgCt}`);
    const svgBody = await svgRes.text();
    assert.ok(svgBody.includes("<svg"), "Expected valid <svg> markup in /cartlah-mark.svg");

    const pngRes = await fetch(`${BASE_URL}/google-g.png`);
    assert.equal(pngRes.status, 200, `Expected GET /google-g.png -> 200, got ${pngRes.status}`);
    const pngCt = pngRes.headers.get("content-type") || "";
    assert.ok(pngCt.includes("image/png"), `Expected image/png content-type, got ${pngCt}`);
    const pngBytes = new Uint8Array(await pngRes.arrayBuffer());
    assert.ok(
      pngBytes.length > 64 &&
        pngBytes[0] === 0x89 &&
        pngBytes[1] === 0x50 &&
        pngBytes[2] === 0x4e &&
        pngBytes[3] === 0x47,
      "Expected valid PNG magic bytes in /google-g.png"
    );

    return `SPA HTML (${rootHtml.length}B), cartlah-mark.svg (${svgBody.length}B), google-g.png (${pngBytes.length}B)`;
  });

  // 4. POST /api/shop/search — all 3 SG scenarios
  await runTest("4. POST /api/shop/search covers all 3 SG scenarios (4 platforms each)", async () => {
    const scenarioIds = ["pantry-restock", "baby-sensitive-care", "protein-powder-sg"];
    const sources = [];
    for (const scenarioId of scenarioIds) {
      const { status, json } = await fetchJson("/api/shop/search", {
        method: "POST",
        body: JSON.stringify({
          query: "",
          scenarioId,
          safePreferences: { preferUnitPrice: true, avoidShrinkflation: true },
        }),
      });
      assert.equal(status, 200, `${scenarioId} expected 200`);
      assert.equal(json.scenarioId, scenarioId);
      assert.equal(json.privacyAudit?.zeroPiiGuaranteed, true);
      assert.deepEqual(
        json.privacyAudit?.piiFieldsStripped,
        [],
        `${scenarioId} clean Tier-1 request should have 0 stripped fields, got ${JSON.stringify(json.privacyAudit?.piiFieldsStripped)}`
      );
      assert.equal(json.offers.length, 4, `${scenarioId} expected 4 SG platform offers`);
      const platforms = new Set(json.offers.map((o) => o.platform));
      for (const expected of ["Shopee SG", "Lazada SG", "FairPrice", "Amazon SG"]) {
        assert.ok(platforms.has(expected), `${scenarioId} missing platform ${expected}`);
      }
      for (const offer of json.offers) {
        assert.ok(
          offer.dataSource === "live_grounded" || offer.dataSource === "verified_snapshot",
          `Unexpected dataSource: ${offer.dataSource}`
        );
      }
      scenarioSearches.set(scenarioId, json);
      sources.push(`${scenarioId}:${json.pipeline.dataSourceSummary}`);
    }
    return sources.join(", ");
  });

  // 5. POST /api/shop/search — Strict Tier-2 PII stripping & inline SG regex redaction
  await runTest(
    "5. POST /api/shop/search strips Tier-2 keys & inline SG PII (email, +65, #unit, postal, NRIC)",
    async () => {
      const injectedPii = {
        fullName: "Tan Ah Kow",
        mobileSg: "+65 9876 5432",
        email: "ahkow@secret-sg.example",
        unitNumber: "#12-345",
        postalCodeSg: "560123",
        nric: "S8912345D",
        blockAndStreet: "Blk 999 Ang Mo Kio Ave 8",
      };

      const { status, json } = await fetchJson("/api/shop/search", {
        method: "POST",
        body: JSON.stringify({
          query:
            "Lactose-free 6x1L 1000ml oat milk under S$25.90 deliver to ahkow@secret-sg.example +65 9876 5432 #12-345 Singapore 560123 NRIC S8912345D",
          scenarioId: "pantry-restock",
          fullName: injectedPii.fullName,
          phone: injectedPii.mobileSg,
          email: injectedPii.email,
          nric: injectedPii.nric,
          address: injectedPii.blockAndStreet,
          tier2LocalOnly: injectedPii,
          safePreferences: {
            allergies: ["lactose", "dairy"],
            maxBudgetSgd: 35,
            postalCodeSg: injectedPii.postalCodeSg,
            unitNumber: injectedPii.unitNumber,
          },
        }),
      });

      assert.equal(status, 200);
      assert.equal(json.privacyAudit?.zeroPiiGuaranteed, true);
      const stripped = json.privacyAudit?.piiFieldsStripped || [];
      assert.ok(
        Array.isArray(stripped) && stripped.length >= 10,
        `Expected >=10 stripped PII keys/inline tokens, got: ${JSON.stringify(stripped)}`
      );
      for (const expectedInline of [
        "inline_email",
        "inline_sg_mobile",
        "inline_sg_unit",
        "inline_sg_nric",
        "inline_sg_postal",
      ]) {
        assert.ok(
          stripped.includes(expectedInline),
          `Expected ${expectedInline} in piiFieldsStripped, got: ${JSON.stringify(stripped)}`
        );
      }

      const cloudPreviewStr = JSON.stringify(json.privacyAudit.cloudSafePayloadPreview);
      const echoedQuery = String(json.query || "");
      for (const secretVal of Object.values(injectedPii)) {
        assert.ok(
          !cloudPreviewStr.includes(secretVal),
          `PII leaked into cloudSafePayloadPreview: ${secretVal}`
        );
        assert.ok(!echoedQuery.includes(secretVal), `PII leaked into echoed query: ${secretVal}`);
      }
      assert.ok(!echoedQuery.includes("9876 5432"), "Raw SG phone digits leaked into echoed query");

      // Verify legitimate product specs/prices are preserved uncorrupted
      for (const preservedToken of ["6x1L", "1000ml", "S$25.90"]) {
        assert.ok(
          echoedQuery.includes(preservedToken),
          `Legitimate product spec '${preservedToken}' was corrupted in query: ${echoedQuery}`
        );
      }

      return `stripped ${stripped.length} PII keys/tokens, preserved 6x1L/1000ml/S$25.90`;
    }
  );

  // 6. Custom search anti-fabrication check
  await runTest("6. Custom search never fabricates ungrounded offers", async () => {
    const allowedRetailerHosts = [
      "shopee.sg",
      "lazada.sg",
      "fairprice.com.sg",
      "amazon.sg",
      "taobao.com",
      "tmall.com",
      "qoo10.sg",
      "carousell.sg",
      "coldstorage.com.sg",
      "shengsiong.com.sg",
      "giant.sg",
      "watsons.com.sg",
      "guardian.com.sg",
      "courts.com.sg",
      "challenger.sg",
      "zalora.sg",
    ];
    const queries = [
      "ceramic coffee mug 350ml Singapore",
      "lactose-free soy milk 1L Singapore",
    ];
    const summaries = [];

    for (const q of queries) {
      const { status, json } = await fetchJson("/api/shop/search", {
        method: "POST",
        body: JSON.stringify({ query: q, safePreferences: {} }),
      });
      assert.equal(status, 200);
      assert.equal(
        json.scenarioId,
        null,
        `Custom query '${q}' without scenarioId must not hijack preset scenarioId=${json.scenarioId}`
      );

      if (!serverHasLiveGemini) {
        assert.deepEqual(
          json.offers,
          [],
          `Without live GEMINI_API_KEY, custom query '${q}' must return 0 offers`
        );
        assert.equal(json.pipeline.dataSourceSummary, "verified_snapshot");
      } else {
        for (const offer of json.offers) {
          assert.equal(
            offer.dataSource,
            "live_grounded",
            `Custom offer ${offer.offerId} must be live_grounded, got ${offer.dataSource}`
          );
          assert.ok(
            Array.isArray(offer.citations) && offer.citations.length >= 1,
            `Grounded custom offer ${offer.offerId} missing citations`
          );
          const host = new URL(offer.productUrl).hostname.toLowerCase();
          assert.ok(
            allowedRetailerHosts.some((h) => host === h || host.endsWith(`.${h}`)),
            `Unexpected custom offer hostname: ${host}`
          );
        }
      }
      summaries.push(`"${q.split(" ").slice(0, 3).join(" ")}"->${json.offers.length}`);
    }
    return summaries.join(", ");
  });

  // 7. POST /api/shop/verify — SSE stream on Scenario 1 (Pantry Restock)
  await runTest(
    "7. POST /api/shop/verify SSE on Pantry Restock crowns Amazon SG S$25.90 & catches traps",
    async () => {
      const pantrySearch = scenarioSearches.get("pantry-restock");
      assert.ok(pantrySearch, "Pantry search prerequisite missing");
      const events = await readSseStream("/api/shop/verify", {
        searchId: pantrySearch.searchId,
        query: pantrySearch.query,
        scenarioId: "pantry-restock",
        offers: pantrySearch.offers,
        safePreferences: pantrySearch.privacyAudit.cloudSafePayloadPreview,
      });

      const typesSeen = new Set(events.map((e) => e.data?.type || e.eventName));
      for (const required of ["phase", "code", "stdout", "trap", "result", "done"]) {
        assert.ok(typesSeen.has(required), `Missing required SSE event type: ${required}`);
      }

      const phasesSeen = new Set(
        events.filter((e) => e.data?.type === "phase").map((e) => e.data?.phase)
      );
      for (const reqPhase of ["sanitize", "sandbox_boot", "python_exec", "trap_audit"]) {
        assert.ok(phasesSeen.has(reqPhase), `Missing SSE phase: ${reqPhase}`);
      }

      const stdoutLines = events
        .filter((e) => e.data?.type === "stdout")
        .map((e) => String(e.data?.line || ""));
      for (const prefix of ["[INIT]", "[CALC]", "[TRAP]", "[WINNER]"]) {
        assert.ok(
          stdoutLines.some((l) => l.startsWith(prefix)),
          `Missing stdout trace prefix ${prefix}`
        );
      }

      const resultEvt = events.find((e) => e.data?.type === "result");
      assert.ok(resultEvt?.data?.result, "Missing result payload in SSE stream");
      const summary = resultEvt.data.result;

      assert.ok(
        summary.mode === "managed_agent_sandbox" || summary.mode === "deterministic_fallback",
        `Unexpected verifier mode: ${summary.mode}`
      );
      assert.equal(summary.winnerPlatform, "Amazon SG", "Expected Amazon SG as winner");
      assert.equal(summary.winnerLandedSgd, 25.9, "Expected S$25.90 landed total for Amazon SG");
      assert.equal(summary.pythonAuditChecks?.length, 4, "Expected 4 Python audit checks");
      assert.ok(
        summary.pythonAuditChecks.every((c) => c.passed === true),
        "Expected all 4 Python audit checks to pass"
      );

      const shopee = summary.verifiedOffers.find((o) => o.platform === "Shopee SG");
      assert.ok(shopee, "Missing Shopee SG offer in verifiedOffers");
      assert.ok(
        shopee.trapsCaught.some((t) => t.type === "hidden_shipping"),
        "Expected Shopee SG hidden_shipping trap"
      );
      assert.ok(
        shopee.trapsCaught.some((t) => t.type === "shrinkflation"),
        "Expected Shopee SG shrinkflation trap"
      );

      const lazada = summary.verifiedOffers.find((o) => o.platform === "Lazada SG");
      assert.ok(lazada, "Missing Lazada SG offer in verifiedOffers");
      assert.equal(lazada.verifiedStatus, "disqualified", "Expected Lazada SG disqualified");
      assert.ok(
        lazada.trapsCaught.some(
          (t) =>
            t.type === "allergen_violation" &&
            t.disqualifies === true &&
            /milk/i.test(`${t.badge} ${t.detail}`)
        ),
        "Expected Lazada SG cow's milk powder allergen trap"
      );

      const fairprice = summary.verifiedOffers.find((o) => o.platform === "FairPrice");
      assert.ok(fairprice, "Missing FairPrice offer in verifiedOffers");
      assert.ok(
        fairprice.trapsCaught.some((t) => t.type === "hidden_gst_or_fee"),
        "Expected FairPrice extra fee trap"
      );

      pantryWinner = summary.verifiedOffers.find((o) => o.offerId === summary.winnerOfferId);
      assert.ok(pantryWinner, "Winner offer not found in verifiedOffers");
      pantryVerificationId = summary.verificationId;

      return `mode=${summary.mode} (${summary.agentModel}), ${events.length} SSE events, winner=${summary.winnerPlatform} S$${summary.winnerLandedSgd.toFixed(2)}`;
    }
  );

  // 8. POST /api/shop/verify — SSE stream on Scenarios 2 & 3
  await runTest(
    "8. POST /api/shop/verify SSE verifies Scenario 2 (FairPrice S$32.90) & Scenario 3 (Lazada S$58.90)",
    async () => {
      const expectations = [
        {
          scenarioId: "baby-sensitive-care",
          winnerPlatform: "FairPrice",
          winnerLandedSgd: 32.9,
          disqualifiedPlatform: "Lazada SG",
          allergenRegex: /fragrance|parfum|methylisothiazolinone/i,
        },
        {
          scenarioId: "protein-powder-sg",
          winnerPlatform: "Lazada SG",
          winnerLandedSgd: 58.9,
          disqualifiedPlatform: "FairPrice",
          allergenRegex: /whey|milk/i,
        },
      ];

      const out = [];
      for (const exp of expectations) {
        const srch = scenarioSearches.get(exp.scenarioId);
        assert.ok(srch, `Missing search result for ${exp.scenarioId}`);
        const events = await readSseStream("/api/shop/verify", {
          searchId: srch.searchId,
          query: srch.query,
          scenarioId: exp.scenarioId,
          offers: srch.offers,
          safePreferences: srch.privacyAudit.cloudSafePayloadPreview,
        });
        const resultEvt = events.find((e) => e.data?.type === "result");
        assert.ok(resultEvt?.data?.result, `${exp.scenarioId}: missing SSE result event`);
        const summary = resultEvt.data.result;

        assert.equal(
          summary.winnerPlatform,
          exp.winnerPlatform,
          `${exp.scenarioId}: expected ${exp.winnerPlatform}, got ${summary.winnerPlatform}`
        );
        assert.equal(
          summary.winnerLandedSgd,
          exp.winnerLandedSgd,
          `${exp.scenarioId}: expected S$${exp.winnerLandedSgd}, got S$${summary.winnerLandedSgd}`
        );

        const disq = summary.verifiedOffers.find((o) => o.platform === exp.disqualifiedPlatform);
        assert.ok(disq, `${exp.scenarioId}: missing ${exp.disqualifiedPlatform}`);
        assert.equal(
          disq.verifiedStatus,
          "disqualified",
          `${exp.scenarioId}: expected ${exp.disqualifiedPlatform} disqualified`
        );
        assert.ok(
          disq.trapsCaught.some(
            (t) => t.type === "allergen_violation" && exp.allergenRegex.test(`${t.badge} ${t.detail}`)
          ),
          `${exp.scenarioId}: expected allergen match ${exp.allergenRegex} on ${exp.disqualifiedPlatform}`
        );

        out.push(`${exp.scenarioId}->${summary.winnerPlatform} S$${summary.winnerLandedSgd.toFixed(2)}`);
      }
      return out.join(", ");
    }
  );

  await runTest(
    "Mixed ml/g offers are excluded from unit-price ranking and savings",
    async () => {
      const search = scenarioSearches.get("pantry-restock");
      assert.ok(search, "Missing pantry search result");
      const offers = structuredClone(search.offers);
      const incompatible = offers.find((o) => o.platform === "Shopee SG");
      assert.ok(incompatible, "Missing Shopee offer");
      incompatible.unitBase = "g";
      incompatible.unitQuantity = 100;
      incompatible.unitLabel = "100g";
      const events = await readSseStream("/api/shop/verify", {
        searchId: search.searchId,
        query: search.query,
        offers,
        safePreferences: search.privacyAudit.cloudSafePayloadPreview,
      });
      const summary = events.find((e) => e.data?.type === "result")?.data?.result;
      assert.ok(summary, "Missing verification result");
      assert.equal(summary.winnerPlatform, "Amazon SG");
      const checked = summary.verifiedOffers.find((o) => o.offerId === incompatible.offerId);
      assert.equal(checked?.verifiedStatus, "disqualified");
      assert.ok(checked.trapsCaught.some((t) => t.type === "incompatible_unit" && t.disqualifies));
      assert.ok(!checked.trapsCaught.some((t) => t.type === "shrinkflation"));
      assert.ok(!summary.savingsExplanation.includes("Shopee SG"));
      assert.equal(new Set(summary.verifiedOffers.map((o) => o.offerId)).size, offers.length);
      return `winner=${summary.winnerPlatform}; incompatible ${incompatible.unitBase} offer blocked`;
    }
  );

  // 9. POST /api/ap2/mandate — Validation + valid HMAC-SHA256 mandate creation
  await runTest(
    "9. POST /api/ap2/mandate rejects invalid totals (400) & mints 300s HMAC-SHA256 mandate",
    async () => {
      assert.ok(pantryWinner, "Pantry winner prerequisite missing");

      const badMandate = await fetchJson("/api/ap2/mandate", {
        method: "POST",
        body: JSON.stringify({
          offerId: pantryWinner.offerId,
          platform: pantryWinner.platform,
          merchantName: pantryWinner.merchantName,
          itemTitle: pantryWinner.itemTitle,
          unitLabel: pantryWinner.unitLabel,
          lockedTotalSgd: -10,
          headlinePriceSgd: 27.9,
          shippingFeeSgd: 0,
        }),
      });
      assert.equal(badMandate.status, 400, `Expected 400 for negative lockedTotalSgd, got ${badMandate.status}`);
      assert.equal(badMandate.json.error, "INVALID_MANDATE_REQUEST");

      const { status, json } = await fetchJson("/api/ap2/mandate", {
        method: "POST",
        body: JSON.stringify({
          offerId: pantryWinner.offerId,
          platform: pantryWinner.platform,
          merchantName: pantryWinner.merchantName,
          itemTitle: pantryWinner.itemTitle,
          unitLabel: pantryWinner.unitLabel,
          lockedTotalSgd: pantryWinner.landedTotalSgd,
          headlinePriceSgd: pantryWinner.headlinePriceSgd,
          shippingFeeSgd: pantryWinner.shippingFeeSgd,
          voucherDiscountSgd: pantryWinner.voucherDiscountSgd,
          verificationId: pantryVerificationId,
        }),
      });

      assert.ok(status === 200 || status === 201, `Expected 200/201, got ${status}`);
      assert.equal(json.protocol, "AP2-v1-CartLah");
      assert.equal(json.currency, "SGD");
      assert.equal(json.lockedTotalSgd, 25.9);
      assert.equal(json.algorithm, "HMAC-SHA256");
      assert.equal(json.ttlSeconds, 300);
      assert.match(json.signature, /^[a-f0-9]{64}$/, "Expected 64-hex HMAC-SHA256 signature");
      assert.match(json.itemsHash, /^[a-f0-9]{64}$/, "Expected 64-hex SHA-256 itemsHash");
      assert.match(json.nonce, /^[a-f0-9]{32}$/, "Expected 32-hex single-use nonce");

      const ttlMs = Date.parse(json.expiresAt) - Date.parse(json.issuedAt);
      assert.equal(ttlMs, 300_000, `Expected exactly 300000ms expiry window, got ${ttlMs}`);

      activeMandate = json;
      return `mandateId=${json.mandateId}, locked=S$${json.lockedTotalSgd.toFixed(2)}`;
    }
  );

  // 10. POST /api/ap2/complete — Malformed/invalid signatures, unknown mandate & negative total (no 500!)
  await runTest(
    "10. POST /api/ap2/complete rejects malformed hex/wrong sig (401), unknown ID (404), bad total (400)",
    async () => {
      assert.ok(activeMandate, "Mandate prerequisite missing");

      // Odd-length / non-hex signature (tests timingSafeEqual buffer-length safety -> 401, never 500)
      const malformedSig = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: "not-valid-hex-signature-odd!!",
          nonce: activeMandate.nonce,
          presentedTotalSgd: activeMandate.lockedTotalSgd,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_sig_probe_0001",
        }),
      });
      assert.equal(malformedSig.status, 401, `Expected 401 on malformed signature, got ${malformedSig.status}`);
      assert.equal(malformedSig.json.error, "AP2_INVALID_SIGNATURE");

      // Same-length wrong 64-hex signature -> 401
      const wrongHexSig = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: "0".repeat(64),
          nonce: activeMandate.nonce,
          presentedTotalSgd: activeMandate.lockedTotalSgd,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_sig_probe_0002",
        }),
      });
      assert.equal(wrongHexSig.status, 401, `Expected 401 on forged 64-hex signature, got ${wrongHexSig.status}`);
      assert.equal(wrongHexSig.json.error, "AP2_INVALID_SIGNATURE");

      // Unknown mandateId -> 404
      const unknownMandate = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: "ap2_mnd_doesnotexist",
          signature: activeMandate.signature,
          nonce: activeMandate.nonce,
          presentedTotalSgd: activeMandate.lockedTotalSgd,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_unknown_0003",
        }),
      });
      assert.equal(unknownMandate.status, 404, `Expected 404 on unknown mandateId, got ${unknownMandate.status}`);
      assert.equal(unknownMandate.json.error, "AP2_MANDATE_NOT_FOUND");

      // Negative presentedTotalSgd -> 400
      const negTotal = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: activeMandate.signature,
          nonce: activeMandate.nonce,
          presentedTotalSgd: -1,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_neg_0004",
        }),
      });
      assert.equal(negTotal.status, 400, `Expected 400 on negative total, got ${negTotal.status}`);
      assert.equal(negTotal.json.error, "INVALID_AP2_COMPLETE_REQUEST");

      return "401 malformed/forged sig, 404 unknown ID, 400 negative total (0 500s, nonce intact)";
    }
  );

  // 11. POST /api/ap2/complete — +S$5.00 tamper (HTTP 409) + genuine checkout on preserved nonce (HTTP 200)
  await runTest(
    "11. POST /api/ap2/complete blocks +S$5.00 tamper (409) & completes genuine S$25.90 checkout (200)",
    async () => {
      assert.ok(activeMandate, "Mandate prerequisite missing");
      const tamperedTotal = Number((activeMandate.lockedTotalSgd + 5.0).toFixed(2));
      const tamperRes = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: activeMandate.signature,
          nonce: activeMandate.nonce,
          presentedTotalSgd: tamperedTotal,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_tamper_probe_9999",
        }),
      });

      assert.equal(tamperRes.status, 409, `Expected HTTP 409 Conflict, got ${tamperRes.status}`);
      assert.equal(tamperRes.json.ok, false);
      assert.equal(tamperRes.json.error, "AP2_PRICE_TAMPER_DETECTED");
      assert.equal(tamperRes.json.verdict, "PAYMENT_BLOCKED");
      assert.equal(tamperRes.json.lockedTotalSgd, 25.9);
      assert.equal(tamperRes.json.presentedTotalSgd, 30.9);
      assert.equal(tamperRes.json.deltaSgd, 5);

      // Immediately complete genuine checkout using the preserved single-use nonce
      const { status, json } = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: activeMandate.signature,
          nonce: activeMandate.nonce,
          presentedTotalSgd: activeMandate.lockedTotalSgd,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_incognito_sgd_4242",
          webmcpMode: "webmcp_browser_shim",
          webmcpAuditLog: [
            {
              step: 1,
              toolName: "cartlah_fill_sg_checkout_form",
              field: "sg_checkout_6_fields",
              maskedValuePreview: "W*** T** · +65 9876 5432 · leak@example.sg",
              mode: "webmcp_browser_shim",
              timestamp: new Date().toISOString(),
              status: "filled",
            },
          ],
        }),
      });

      assert.equal(status, 200, `Expected HTTP 200, got ${status}: ${JSON.stringify(json)}`);
      assert.equal(json.ok, true);
      assert.equal(json.verdict, "DEMO_CHECKOUT_VERIFIED");
      assert.equal(json.simulatedTotalSgd, 25.9);
      assert.equal(json.currency, "SGD");
      assert.equal(json.platform, "Amazon SG");
      assert.equal(json.ucpManifestUrl, "/.well-known/ucp");
      assert.match(json.receiptSignature, /^[a-f0-9]{64}$/, "Expected 64-hex receiptSignature");
      assert.ok(Array.isArray(json.webmcpAuditLog) && json.webmcpAuditLog.length === 1);
      assert.ok(
        !json.webmcpAuditLog[0].maskedValuePreview.includes("9876 5432") &&
          !json.webmcpAuditLog[0].maskedValuePreview.includes("leak@example.sg"),
        "Server must mask raw PII inside webmcpAuditLog"
      );

      return `tamper +S$5.00->409, genuine S$25.90->200 (${json.receiptId})`;
    }
  );

  // 12. POST /api/ap2/complete — Replay of consumed mandate/nonce -> HTTP 409
  await runTest(
    "12. POST /api/ap2/complete replay of consumed mandate/nonce returns HTTP 409 AP2_NONCE_REPLAY_DETECTED",
    async () => {
      assert.ok(activeMandate, "Mandate prerequisite missing");
      const { status, json } = await fetchJson("/api/ap2/complete", {
        method: "POST",
        body: JSON.stringify({
          mandateId: activeMandate.mandateId,
          signature: activeMandate.signature,
          nonce: activeMandate.nonce,
          presentedTotalSgd: activeMandate.lockedTotalSgd,
          paymentMethod: "incognito_test_wallet",
          paymentToken: "gpay_test_tok_replay_attempt_0001",
        }),
      });

      assert.equal(status, 409, `Expected HTTP 409 on replay, got ${status}`);
      assert.equal(json.ok, false);
      assert.equal(json.error, "AP2_NONCE_REPLAY_DETECTED");
      assert.equal(json.verdict, "PAYMENT_BLOCKED");
      return "replay blocked (HTTP 409)";
    }
  );

  console.log(`${"=".repeat(68)}\nResult: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal E2E runner error:", err);
  process.exit(1);
});
