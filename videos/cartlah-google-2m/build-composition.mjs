import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname);
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "audio/plan-120s.json"), "utf8"));

const S = plan.scenes;
function polishCaptionText(raw) {
  return String(raw)
    .replace(/\bCartla\b/gi, "CartLah")
    .replace(/\bFairprice\b/g, "FairPrice")
    .replace(/\b1850 deal\b/g, "S$18.50 deal")
    .replace(/\bplus 65\b/gi, "+65")
    .replace(/(^|\s)\$(\d)/g, "$1S$$$2");
}

const CAPTIONS = plan.captionGroups.map((c, idx, arr) => {
  const next = arr[idx + 1];
  const maxEnd = next ? Number((next.start - 0.04).toFixed(2)) : c.end;
  const safeEnd = Math.min(c.end, maxEnd);
  return {
    ...c,
    text: polishCaptionText(c.text),
    end: Math.max(Number((c.start + 0.12).toFixed(2)), safeEnd),
  };
});

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const captionDivsHtml = CAPTIONS.map(
  (c, idx) => `<div id="cap-${idx}" class="cap-pill"><span class="cap-dot" data-layout-ignore></span><span class="cap-txt">${esc(c.text)}</span></div>`
).join("");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>CartLah — 2-Minute Google Brand CI Presentation</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      @font-face { font-family: 'Google Sans'; src: url('./assets/fonts/google-sans-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
      @font-face { font-family: 'Roboto'; src: url('./assets/fonts/roboto-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
      @font-face { font-family: 'Roboto Mono'; src: url('./assets/fonts/roboto-mono-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }

      :root {
        --bg-canvas: #F8FAFD; --bg-card: #FFFFFF; --bg-subtle: #F1F3F4; --bg-terminal: #202124;
        --border-hairline: #DADCE0; --border-strong: #AECBFA;
        --google-blue: #1A73E8; --google-blue-solid: #0B57D0; --google-blue-ink: #174EA6; --google-blue-tint: #E8F0FE;
        --google-red: #EA4335; --google-red-solid: #B31412; --google-red-ink: #A50E0E; --google-red-tint: #FCE8E6;
        --google-yellow: #FBBC04; --google-yellow-ink: #7A4100; --google-yellow-tint: #FEF7E0;
        --google-green: #34A853; --google-green-solid: #137333; --google-green-ink: #0D652D; --google-green-tint: #E6F4EA;
        --ink-primary: #202124; --ink-body: #3C4043; --ink-muted: #5F6368;
      }

      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: var(--bg-canvas); font-family: 'Roboto', sans-serif; color: var(--ink-primary); -webkit-font-smoothing: antialiased; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: var(--bg-canvas); }

      /* Persistent Google Brand CI Chrome */
      .google-top-bar { position: absolute; top: 0; left: 0; width: 1920px; height: 8px; display: flex; z-index: 60; }
      .gbar-seg { flex: 1; height: 100%; }
      .gbar-b { background: var(--google-blue); } .gbar-r { background: var(--google-red); } .gbar-y { background: var(--google-yellow); } .gbar-g { background: var(--google-green); }

      .chrome-header { position: absolute; top: 22px; left: 104px; right: 104px; height: 48px; display: flex; align-items: center; justify-content: space-between; z-index: 55; pointer-events: none; }
      .chrome-brand { display: inline-flex; align-items: center; gap: 12px; background: #FFFFFF; border: 2px solid var(--border-hairline); border-radius: 999px; padding: 7px 18px 7px 12px; box-shadow: 0 4px 14px rgba(32,33,36,0.05); }
      .chrome-brand-name { font-family: 'Google Sans', sans-serif; font-weight: 700; font-size: 20px; color: var(--ink-primary); letter-spacing: -0.02em; }
      .chrome-brand-sep { width: 2px; height: 16px; background: var(--border-hairline); }
      .chrome-brand-sub { font-family: 'Roboto Mono', monospace; font-weight: 600; font-size: 16px; color: var(--google-blue-ink); }
      .chrome-meta { display: inline-flex; align-items: center; gap: 10px; background: #FFFFFF; border: 2px solid var(--border-hairline); border-radius: 999px; padding: 7px 18px; font-family: 'Roboto Mono', monospace; font-size: 16px; font-weight: 600; color: var(--ink-body); }
      .live-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--google-green); }

      /* Shared Ambient Background (4 gradients total across entire composition) */
      .dot-grid { position: absolute; inset: 0; background-image: radial-gradient(#DADCE0 1.6px, transparent 1.6px); background-size: 32px 32px; opacity: 0.55; z-index: 0; }
      .orb { position: absolute; border-radius: 50%; pointer-events: none; z-index: 0; }
      .orb-blue { width: 700px; height: 700px; background: radial-gradient(circle, rgba(26,115,232,0.20) 0%, rgba(26,115,232,0) 70%); }
      .orb-green { width: 640px; height: 640px; background: radial-gradient(circle, rgba(52,168,83,0.19) 0%, rgba(52,168,83,0) 70%); }
      .orb-yellow { width: 600px; height: 600px; background: radial-gradient(circle, rgba(251,188,4,0.22) 0%, rgba(251,188,4,0) 70%); }
      .ghost-word { position: absolute; font-family: 'Google Sans', sans-serif; font-weight: 700; font-size: 200px; letter-spacing: -0.04em; color: rgba(26,115,232,0.055); user-select: none; pointer-events: none; z-index: 1; white-space: nowrap; }

      /* Scene Containers */
      .scene { position: absolute; top: 0; left: 0; width: 1920px; height: 1080px; overflow: hidden; background: rgba(248, 250, 253, 0.92); }
      #scene1 { z-index: 1; opacity: 1; }
      #scene2, #scene3, #scene4, #scene5, #scene6, #scene7, #scene8, #scene9, #scene10, #scene11 { z-index: 2; opacity: 0; }

      .scene-shell { position: relative; z-index: 3; display: flex; flex-direction: column; justify-content: center; width: 100%; height: 100%; padding: 92px 104px 136px 104px; gap: 26px; }
      .split-row { display: flex; align-items: stretch; gap: 38px; width: 100%; }
      .col-5 { flex: 5; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 20px; }
      .col-6 { flex: 6; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 20px; }
      .col-7 { flex: 7; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 20px; }

      .eyebrow { display: inline-flex; align-items: center; gap: 10px; width: fit-content; padding: 8px 20px; border-radius: 999px; font-family: 'Roboto Mono', monospace; font-size: 20px; font-weight: 700; letter-spacing: 0.02em; text-transform: uppercase; }
      .eyebrow-blue { background: var(--google-blue-tint); color: var(--google-blue-ink); border: 2px solid var(--border-strong); }
      .eyebrow-red { background: var(--google-red-tint); color: var(--google-red-ink); border: 2px solid #F6AEA9; }
      .eyebrow-green { background: var(--google-green-tint); color: var(--google-green-ink); border: 2px solid #A8DAB5; }
      .eyebrow-yellow { background: var(--google-yellow-tint); color: var(--google-yellow-ink); border: 2px solid #FDE293; }

      .h1-hero { font-family: 'Google Sans', sans-serif; font-weight: 700; font-size: 74px; line-height: 1.07; letter-spacing: -0.03em; color: var(--ink-primary); }
      .h2-display { font-family: 'Google Sans', sans-serif; font-weight: 700; font-size: 60px; line-height: 1.09; letter-spacing: -0.028em; color: var(--ink-primary); }
      .lead-copy { font-family: 'Roboto', sans-serif; font-weight: 400; font-size: 29px; line-height: 1.38; color: var(--ink-body); max-width: 920px; }
      .mono-num { font-family: 'Roboto Mono', monospace; font-variant-numeric: tabular-nums; }

      .g-card { background: var(--bg-card); border: 2px solid var(--border-hairline); border-radius: 28px; padding: 28px 32px; box-shadow: 0 16px 40px rgba(32,33,36,0.07); }
      .g-card-blue { background: var(--google-blue-tint); border: 2px solid var(--border-strong); border-radius: 28px; padding: 26px 30px; }
      .g-card-green { background: var(--google-green-tint); border: 3px solid var(--google-green); border-radius: 28px; padding: 28px 32px; box-shadow: 0 18px 44px rgba(19,115,51,0.12); }
      .g-card-red { background: var(--google-red-tint); border: 3px solid var(--google-red); border-radius: 28px; padding: 26px 30px; }
      .g-card-yellow { background: var(--google-yellow-tint); border: 2px solid #FBBC04; border-radius: 28px; padding: 26px 30px; }

      .ui-frame { background: #FFFFFF; border: 2px solid var(--border-hairline); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 48px rgba(32,33,36,0.11); display: flex; flex-direction: column; }
      .ui-frame-bar { height: 38px; background: var(--bg-subtle); border-bottom: 2px solid var(--border-hairline); display: flex; align-items: center; padding: 0 16px; gap: 8px; flex-shrink: 0; }
      .ui-dot { width: 11px; height: 11px; border-radius: 50%; }
      .ui-url { margin-left: 10px; font-family: 'Roboto Mono', monospace; font-size: 16px; font-weight: 500; color: var(--ink-muted); }
      .ui-frame img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; min-height: 0; }

      .badge-solid-blue, .badge-solid-green, .badge-solid-red { display: inline-flex; align-items: center; gap: 8px; color: #FFFFFF; font-family: 'Roboto Mono', monospace; font-size: 19px; font-weight: 700; padding: 8px 18px; border-radius: 999px; }
      .badge-solid-blue { background: var(--google-blue-solid); }
      .badge-solid-green { background: var(--google-green-solid); }
      .badge-solid-red { background: var(--google-red-solid); }

      .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; width: 100%; }
      .grid-5-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; width: 100%; }
      .step-card { background: #FFFFFF; border: 2px solid var(--border-hairline); border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 8px; }
      .step-num { width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-family: 'Roboto Mono', monospace; font-size: 20px; font-weight: 700; }

      .terminal-box { background: var(--bg-terminal); border: 2px solid #3C4043; border-radius: 24px; padding: 26px 30px; font-family: 'Roboto Mono', monospace; color: #F8FAFD; box-shadow: 0 20px 48px rgba(32,33,36,0.18); }
      .term-line { font-size: 19px; line-height: 1.52; font-variant-numeric: tabular-nums; }

      /* CSS Background Logos prevent duplicate <img> media-discovery warnings */
      .shop-row { display: flex; align-items: center; gap: 14px; }
      .brand-icon { width: 44px; height: 44px; border-radius: 12px; background-color: #FFFFFF; background-size: contain; background-position: center; background-repeat: no-repeat; border: 2px solid var(--border-hairline); flex-shrink: 0; }
      .ico-g { width: 24px; height: 24px; border: 0; border-radius: 0; background-color: transparent; background-image: url('./assets/ui/google-g.png'); }
      .ico-gem { width: 24px; height: 24px; border: 0; border-radius: 0; background-color: transparent; background-image: url('./assets/ui/gemini-mark.svg'); }
      .ico-shopee { background-image: url('./assets/logos/shopee.png'); }
      .ico-lazada { background-image: url('./assets/logos/lazada.jpg'); }
      .ico-fairprice { background-image: url('./assets/logos/fairprice.jpg'); }
      .ico-amazon { background-image: url('./assets/logos/amazon.png'); }

      /* Lower-Third Synced Caption Rail */
      #caption-rail { position: absolute; left: 104px; right: 104px; bottom: 26px; height: 76px; display: flex; align-items: center; justify-content: center; z-index: 70; pointer-events: none; }
      .cap-pill { position: absolute; opacity: 0; display: inline-flex; align-items: center; gap: 14px; max-width: 1640px; background: rgba(32,33,36,0.95); color: #FFFFFF; padding: 14px 30px; border-radius: 999px; box-shadow: 0 10px 28px rgba(32,33,36,0.22); border: 2px solid rgba(255,255,255,0.14); }
      .cap-dot { width: 12px; height: 12px; border-radius: 50%; background: #8AB4F8; flex-shrink: 0; }
      .cap-txt { font-family: 'Google Sans', sans-serif; font-size: 27px; font-weight: 600; letter-spacing: -0.01em; color: #FFFFFF; white-space: nowrap; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-width="1920" data-height="1080" data-start="0" data-duration="120">
      <audio id="keynote-audio" src="audio/mix-120s.mp3" data-start="0" data-duration="120" data-track-index="1" data-volume="1"></audio>

      <div class="dot-grid" data-layout-ignore></div>
      <div class="orb orb-blue" style="top:-180px; left:-100px;" data-layout-ignore></div>
      <div class="orb orb-green" style="bottom:-190px; right:-80px;" data-layout-ignore></div>
      <div class="orb orb-yellow" style="top:160px; right:360px;" data-layout-ignore></div>

      <div class="google-top-bar" data-layout-ignore>
        <div class="gbar-seg gbar-b"></div><div class="gbar-seg gbar-r"></div><div class="gbar-seg gbar-y"></div><div class="gbar-seg gbar-g"></div>
      </div>

      <div class="chrome-header" data-layout-ignore>
        <div class="chrome-brand">
          <span class="brand-icon ico-g"></span>
          <span class="chrome-brand-name">CartLah</span>
          <span class="chrome-brand-sep"></span>
          <span class="chrome-brand-sub">Built with Gemini 4</span>
        </div>
        <div class="chrome-meta">
          <span class="live-dot"></span>
          <span>Google Cloud Run · asia-southeast1 · Zero-PII</span>
        </div>
      </div>

      <!-- SCENE 1: HOOK -->
      <div id="scene1" class="scene" data-layout-allow-overflow>
        <div class="ghost-word" style="bottom:110px; left:80px;" data-layout-ignore>S$18.50?</div>
        <div class="scene-shell">
          <div class="split-row">
            <div class="col-6">
              <div id="s1-tag" class="eyebrow eyebrow-blue">Singapore Grocery Restock</div>
              <h1 id="s1-title" class="h1-hero">Six cartons of oat milk for S$18.50?</h1>
              <p id="s1-sub" class="lead-copy">The lowest sticker price on the page looks like an instant win—until checkout reveals what the headline hid.</p>
              <div id="s1-twist" class="g-card-red" style="display:flex; align-items:center; justify-content:space-between; gap:20px;">
                <div>
                  <div style="font-family:'Roboto Mono',monospace; font-size:19px; font-weight:700; color:var(--google-red-ink);">REAL CHECKOUT REALITY</div>
                  <div style="font-family:'Google Sans',sans-serif; font-size:30px; font-weight:700; color:var(--ink-primary); margin-top:4px;">+S$8.49 bulky shipping · Only 3 cartons</div>
                </div>
                <span class="badge-solid-red">S$9.00 / L</span>
              </div>
            </div>
            <div class="col-6">
              <div id="s1-card" class="g-card" style="display:flex; flex-direction:column; gap:22px;">
                <div class="shop-row" style="justify-content:space-between;">
                  <div class="shop-row">
                    <span class="brand-icon ico-shopee"></span>
                    <div>
                      <div style="font-family:'Google Sans',sans-serif; font-size:28px; font-weight:700;">Flash Deal Sticker</div>
                      <div style="font-size:22px; color:var(--ink-muted);">Barista Oat Milk Bundle</div>
                    </div>
                  </div>
                  <span class="eyebrow eyebrow-yellow" style="font-size:18px; padding:6px 16px;">Headline #1</span>
                </div>
                <div style="display:flex; align-items:center; gap:26px; background:var(--bg-subtle); border-radius:22px; padding:22px 26px;">
                  <img src="assets/ui/oatside-barista-fairprice.jpg" alt="" style="width:136px; height:136px; object-fit:contain; border-radius:16px; background:#fff; padding:8px;" />
                  <div>
                    <div style="font-size:21px; font-weight:600; color:var(--ink-muted);">ADVERTISED STICKER</div>
                    <div class="mono-num" style="font-size:70px; font-weight:700; color:var(--google-blue-ink); line-height:1.05;">S$18.50</div>
                    <div style="font-size:21px; font-weight:600; color:var(--google-red-ink); margin-top:6px;">Fine print: 3 × 1L pack + S$8.49 delivery</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 2: PROBLEM -->
      <div id="scene2" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div id="s2-tag" class="eyebrow eyebrow-red">Why Sticker Prices Mislead</div>
          <h2 id="s2-title" class="h2-display">Three traps hidden behind “cheapest” listings</h2>
          <div class="grid-3">
            <div id="s2-c1" class="g-card" style="border-top: 8px solid var(--google-red); display:flex; flex-direction:column; gap:14px;">
              <span class="badge-solid-red" style="width:fit-content;">01 · SURCHARGE TRAP</span>
              <div style="font-family:'Google Sans',sans-serif; font-size:36px; font-weight:700;">Checkout Shipping</div>
              <div class="mono-num" style="font-size:50px; font-weight:700; color:var(--google-red-ink);">+S$8.49</div>
              <p style="font-size:25px; line-height:1.38; color:var(--ink-body);">Heavy liquid couriers &amp; small-basket fees inflate low stickers by up to 46% at payment.</p>
            </div>
            <div id="s2-c2" class="g-card" style="border-top: 8px solid var(--google-yellow); display:flex; flex-direction:column; gap:14px;">
              <span class="eyebrow eyebrow-yellow">02 · SHRINKFLATION</span>
              <div style="font-family:'Google Sans',sans-serif; font-size:36px; font-weight:700;">Smaller Pack Size</div>
              <div class="mono-num" style="font-size:50px; font-weight:700; color:var(--google-yellow-ink);">3L vs 6L</div>
              <p style="font-size:25px; line-height:1.38; color:var(--ink-body);">“Value bundles” quietly halve carton count—doubling true cost per litre or 100g.</p>
            </div>
            <div id="s2-c3" class="g-card" style="border-top: 8px solid var(--google-blue); display:flex; flex-direction:column; gap:14px;">
              <span class="badge-solid-blue" style="width:fit-content;">03 · FINE PRINT</span>
              <div style="font-family:'Google Sans',sans-serif; font-size:36px; font-weight:700;">Hidden Allergens</div>
              <div class="mono-num" style="font-size:50px; font-weight:700; color:var(--google-blue-ink);">3.5% Dairy</div>
              <p style="font-size:25px; line-height:1.38; color:var(--ink-body);">Dairy milk powder, whey, or synthetic parfum buried inside ingredient panels.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 3: MEET CARTLAH -->
      <div id="scene3" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div class="split-row" style="align-items:center;">
            <div class="col-6">
              <div id="s3-pill" class="eyebrow eyebrow-blue"><span class="brand-icon ico-gem"></span><span>Powered by Gemini 4 on Google Cloud</span></div>
              <h2 id="s3-title" class="h1-hero">Meet CartLah.</h2>
              <p id="s3-copy" class="lead-copy">Your private Singapore AI shopping agent that audits landed SGD cost, pack size, and ingredients before you pay.</p>
            </div>
            <div class="col-6">
              <div id="s3-shot" class="ui-frame" style="height:350px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">cartlah-747498597082.asia-southeast1.run.app</span></div>
                <img src="assets/ui/landing.png" alt="" />
              </div>
            </div>
          </div>
          <div id="s3-steps" class="grid-5-steps">
            <div class="step-card"><div class="step-num" style="background:var(--google-blue-tint); color:var(--google-blue-ink);">01</div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Private Vault</div><div style="font-size:20px; color:var(--ink-muted);">0 PII leaves browser</div></div>
            <div class="step-card"><div class="step-num" style="background:var(--google-blue-tint); color:var(--google-blue-ink);">02</div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Gemini 4 Search</div><div style="font-size:20px; color:var(--ink-muted);">Hydrogen + Neon SG</div></div>
            <div class="step-card"><div class="step-num" style="background:var(--google-green-tint); color:var(--google-green-ink);">03</div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Sandbox Audit</div><div style="font-size:20px; color:var(--ink-muted);">Managed Agents Python</div></div>
            <div class="step-card"><div class="step-num" style="background:var(--google-yellow-tint); color:var(--google-yellow-ink);">04</div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">AP2 Price Lock</div><div style="font-size:20px; color:var(--ink-muted);">HMAC-SHA256 · 409</div></div>
            <div class="step-card"><div class="step-num" style="background:var(--google-green-tint); color:var(--google-green-ink);">05</div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">WebMCP + GPay</div><div style="font-size:20px; color:var(--ink-muted);">Local fill · SGD TEST</div></div>
          </div>
        </div>
      </div>

      <!-- SCENE 4: ZERO-PII VAULT -->
      <div id="scene4" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div id="s4-tag" class="eyebrow eyebrow-green">Step 1 · Architectural Zero-PII Boundary</div>
          <h2 id="s4-title" class="h2-display">Preferences go to Gemini. Personal data stays on device.</h2>
          <div class="split-row">
            <div class="col-6">
              <div id="s4-t1" class="g-card-blue" style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center;"><span class="badge-solid-blue">TIER 1 · CLOUD-SAFE</span><span class="mono-num" style="font-size:20px; font-weight:700; color:var(--google-blue-ink);">Sent to Gemini 4</span></div>
                <div style="font-family:'Google Sans',sans-serif; font-size:29px; font-weight:700;">Allergies: lactose, dairy · Budget ≤ S$35</div>
                <div style="font-size:23px; color:var(--ink-body);">Only anonymous shopping rules cross the cloud boundary.</div>
              </div>
              <div id="s4-t2" class="g-card-green" style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center;"><span class="badge-solid-green">TIER 2 · DEVICE-ONLY VAULT</span><span class="mono-num" style="font-size:20px; font-weight:700; color:var(--google-green-ink);">0 PII Sent</span></div>
                <div style="font-family:'Google Sans',sans-serif; font-size:29px; font-weight:700;">Wei Ming Tan · +65 9123 4567 · #08-142 · S460418</div>
                <div style="font-size:23px; color:var(--ink-body);">Stored strictly in browser localStorage &amp; redacted server-side.</div>
              </div>
            </div>
            <div class="col-6">
              <div id="s4-shot" class="ui-frame" style="height:470px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">Private Preference Vault · localStorage</span></div>
                <img src="assets/ui/vault.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 5: GEMINI 4 SEARCH -->
      <div id="scene5" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div class="split-row" style="align-items:center;">
            <div class="col-6">
              <div id="s5-tag" class="eyebrow eyebrow-blue">Step 2 · Quota-Safe Gemini 4 Routing</div>
              <h2 id="s5-title" class="h2-display">One prompt lines up Singapore’s top stores</h2>
              <p id="s5-copy" class="lead-copy">Gemini 4 Hydrogen parses unit &amp; allergen intent in under a second, while Gemini 4 Neon grounds Singapore retail listings.</p>
              <div id="s5-stores" style="display:grid; grid-template-columns:repeat(2, 1fr); gap:16px;">
                <div class="g-card" style="padding:16px 20px; display:flex; align-items:center; gap:14px;"><span class="brand-icon ico-shopee"></span><div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Shopee SG</div><div class="mono-num" style="font-size:20px; color:var(--ink-muted);">S$18.50 sticker</div></div></div>
                <div class="g-card" style="padding:16px 20px; display:flex; align-items:center; gap:14px;"><span class="brand-icon ico-lazada"></span><div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Lazada SG</div><div class="mono-num" style="font-size:20px; color:var(--ink-muted);">S$21.90 sticker</div></div></div>
                <div class="g-card" style="padding:16px 20px; display:flex; align-items:center; gap:14px;"><span class="brand-icon ico-fairprice"></span><div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">FairPrice</div><div class="mono-num" style="font-size:20px; color:var(--ink-muted);">S$26.40 sticker</div></div></div>
                <div class="g-card" style="padding:16px 20px; display:flex; align-items:center; gap:14px;"><span class="brand-icon ico-amazon"></span><div><div style="font-family:'Google Sans',sans-serif; font-size:24px; font-weight:700;">Amazon SG</div><div class="mono-num" style="font-size:20px; color:var(--ink-muted);">S$27.90 sticker</div></div></div>
              </div>
            </div>
            <div class="col-6">
              <div id="s5-shot" class="ui-frame" style="height:500px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">Pantry Restock · Oat Milk 6-Pack</span></div>
                <img src="assets/ui/streaming.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 6: TRAPS CAUGHT -->
      <div id="scene6" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div id="s6-tag" class="eyebrow eyebrow-red">Live Trap Audit · Oat Milk 6-Pack</div>
          <h2 id="s6-title" class="h2-display">The three cheaper-looking offers all fail inspection</h2>
          <div class="grid-3">
            <div id="s6-sh" class="g-card" style="border:3px solid #F6AEA9; display:flex; flex-direction:column; gap:14px;">
              <div class="shop-row" style="justify-content:space-between;"><div class="shop-row"><span class="brand-icon ico-shopee"></span><span style="font-family:'Google Sans',sans-serif; font-size:28px; font-weight:700;">Shopee SG</span></div><span class="eyebrow eyebrow-yellow" style="font-size:16px; padding:5px 12px;">2 TRAPS</span></div>
              <div class="mono-num" style="font-size:42px; font-weight:700; color:var(--google-red-ink);">S$18.50 → S$26.99</div>
              <div class="g-card-red" style="padding:16px 20px;"><div style="font-size:22px; font-weight:700; color:var(--google-red-ink);">+S$8.49 Bulky Shipping</div><div style="font-size:22px; font-weight:700; color:var(--ink-primary); margin-top:4px;">50% Shrinkflation (3 × 1L = S$9.00/L)</div></div>
            </div>
            <div id="s6-lz" class="g-card" style="border:3px solid var(--google-red); background:#FFF8F7; display:flex; flex-direction:column; gap:14px;">
              <div class="shop-row" style="justify-content:space-between;"><div class="shop-row"><span class="brand-icon ico-lazada"></span><span style="font-family:'Google Sans',sans-serif; font-size:28px; font-weight:700;">Lazada SG</span></div><span class="badge-solid-red" style="font-size:16px; padding:6px 14px;">BLOCKED</span></div>
              <div class="mono-num" style="font-size:42px; font-weight:700; color:var(--google-red-ink);">DISQUALIFIED</div>
              <div class="g-card-red" style="padding:16px 20px;"><div style="font-size:22px; font-weight:700; color:var(--google-red-ink);">Allergen Violation Caught</div><div style="font-size:22px; font-weight:700; color:var(--ink-primary); margin-top:4px;">Contains Skimmed Cow’s Milk Powder (3.5%)</div></div>
            </div>
            <div id="s6-fp" class="g-card" style="border:3px solid #FDE293; display:flex; flex-direction:column; gap:14px;">
              <div class="shop-row" style="justify-content:space-between;"><div class="shop-row"><span class="brand-icon ico-fairprice"></span><span style="font-family:'Google Sans',sans-serif; font-size:28px; font-weight:700;">FairPrice</span></div><span class="eyebrow eyebrow-yellow" style="font-size:16px; padding:5px 12px;">EXTRA FEES</span></div>
              <div class="mono-num" style="font-size:42px; font-weight:700; color:var(--google-yellow-ink);">S$26.40 → S$32.38</div>
              <div class="g-card-yellow" style="padding:16px 20px;"><div style="font-size:22px; font-weight:700; color:var(--google-yellow-ink);">+S$5.98 Checkout Add-Ons</div><div style="font-size:22px; font-weight:700; color:var(--ink-primary); margin-top:4px;">S$3.99 delivery + S$1.99 small-order fee</div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 7: VERIFIED WINNER -->
      <div id="scene7" class="scene" data-layout-allow-overflow>
        <div class="ghost-word" style="top:90px; right:80px; color:rgba(52,168,83,0.07);" data-layout-ignore>WINNER</div>
        <div class="scene-shell">
          <div class="split-row" style="align-items:center;">
            <div class="col-6">
              <div id="s7-badge" class="badge-solid-green" style="width:fit-content;">VERIFIED BEST VALUE · 100% DAIRY-FREE</div>
              <h2 id="s7-title" class="h1-hero">Highest sticker. Lowest real total.</h2>
              <p id="s7-copy" class="lead-copy">Amazon SG starts at S$27.90, clips a S$2.00 voucher, and ships all 6 litres free—saving S$28.08 vs Shopee’s equivalent volume.</p>
              <div id="s7-math" class="g-card-green" style="display:flex; align-items:center; justify-content:space-between;">
                <div><div style="font-size:21px; font-weight:700; color:var(--google-green-ink);">AMAZON SG · 6 × 1L CASE</div><div class="mono-num" style="font-size:62px; font-weight:700; color:var(--ink-primary); line-height:1.05;">S$25.90</div></div>
                <div style="text-align:right;"><div style="font-size:21px; font-weight:700; color:var(--google-green-ink);">UNIT COST</div><div class="mono-num" style="font-size:40px; font-weight:700; color:var(--google-green-ink);">S$4.32 / L</div></div>
              </div>
            </div>
            <div class="col-6">
              <div id="s7-shot" class="ui-frame" style="height:490px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">Verified Comparison Matrix · Winner Crowned</span></div>
                <img src="assets/ui/compare-grid.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 8: SANDBOX PROOF -->
      <div id="scene8" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div id="s8-tag" class="eyebrow eyebrow-blue">Step 3 · Gemini Managed Agents Linux Sandbox</div>
          <h2 id="s8-title" class="h2-display">Deterministic Python math—never LLM guesswork</h2>
          <div class="split-row">
            <div class="col-7">
              <div id="s8-term" class="terminal-box" style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between; color:#8AB4F8; font-size:18px; border-bottom:1px solid #3C4043; padding-bottom:10px; margin-bottom:4px;">
                  <span>antigravity-preview-09-2026 · remote Linux sandbox</span>
                  <span style="color:#81C995;">4/4 AUDIT CHECKS PASSED</span>
                </div>
                <div class="term-line" style="color:#E8EAED;">[INIT] Auditing 4 SG offers | unit=ml | ref_pack=6000 | budget&lt;=S$35.00</div>
                <div class="term-line" style="color:#FDD663;">[TRAP] Shopee SG  -&gt; Hidden +S$8.49 Shipping &amp; 50% Shrinkflation</div>
                <div class="term-line" style="color:#F28B82;">[TRAP] Lazada SG  -&gt; Allergen: Skimmed Cow's Milk Powder (CRITICAL)</div>
                <div class="term-line" style="color:#FDD663;">[TRAP] FairPrice  -&gt; Extra Fees +S$5.98 (landed S$32.38)</div>
                <div class="term-line" style="color:#81C995; font-weight:700;">[WINNER] Amazon SG at S$25.90 landed (S$4.32/L) | saves S$28.08</div>
              </div>
            </div>
            <div class="col-5">
              <div id="s8-c1" class="g-card-green">
                <div style="font-family:'Roboto Mono',monospace; font-size:19px; font-weight:700; color:var(--google-green-ink);">INSPECTABLE TRACE</div>
                <div style="font-family:'Google Sans',sans-serif; font-size:30px; font-weight:700; margin-top:6px;">Every formula, script &amp; citation exposed</div>
                <p style="font-size:23px; color:var(--ink-body); margin-top:8px;">Interactions API v1beta runs exact unit-cost &amp; allergen-alias Python code inside an isolated container.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 9: AP2 + HTTP 409 -->
      <div id="scene9" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div id="s9-tag" class="eyebrow eyebrow-red">Step 4 · Cryptographic AP2 Cart Mandate</div>
          <h2 id="s9-title" class="h2-display">Sneak +S$5.00 at checkout? HTTP 409 blocks it cold.</h2>
          <div class="split-row">
            <div class="col-5">
              <div id="s9-lock" class="g-card" style="display:flex; flex-direction:column; gap:12px;">
                <span class="badge-solid-blue" style="width:fit-content;">HMAC-SHA256 SIGNED MANDATE</span>
                <div class="mono-num" style="font-size:50px; font-weight:700; color:var(--google-green-ink);">Locked: S$25.90</div>
                <div style="font-size:23px; color:var(--ink-body);">Binds SHA-256 itemsHash, single-use nonce &amp; 5-minute TTL window.</div>
              </div>
              <div id="s9-block" class="g-card-red" style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center;"><span class="badge-solid-red">HTTP 409 CONFLICT</span><span class="mono-num" style="font-size:22px; font-weight:700; color:var(--google-red-ink);">+S$5.00 DRIFT</span></div>
                <div style="font-family:'Google Sans',sans-serif; font-size:29px; font-weight:700; color:var(--ink-primary);">PAYMENT_BLOCKED · Nonce Preserved</div>
              </div>
            </div>
            <div class="col-7">
              <div id="s9-shot" class="ui-frame" style="height:480px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">POST /api/ap2/complete · AP2_PRICE_TAMPER_DETECTED</span></div>
                <img src="assets/ui/tamper.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 10: WEBMCP + GPAY -->
      <div id="scene10" class="scene" data-layout-allow-overflow>
        <div class="scene-shell">
          <div class="split-row" style="align-items:center;">
            <div class="col-6">
              <div id="s10-tag" class="eyebrow eyebrow-green">Step 5 · Least-Privilege WebMCP + Google Pay TEST</div>
              <h2 id="s10-title" class="h2-display">Six Singapore fields filled locally. Zero cloud round-trip.</h2>
              <p id="s10-copy" class="lead-copy">WebMCP populates your HDB block, unit, and postal code inside the browser DOM, then mints a signed Google Pay TEST receipt.</p>
              <div id="s10-pills" style="display:flex; flex-wrap:wrap; gap:12px;">
                <span class="eyebrow eyebrow-green" style="font-size:18px;">✓ Full Name</span>
                <span class="eyebrow eyebrow-green" style="font-size:18px;">✓ +65 Mobile</span>
                <span class="eyebrow eyebrow-green" style="font-size:18px;">✓ Block &amp; Street</span>
                <span class="eyebrow eyebrow-green" style="font-size:18px;">✓ #Unit</span>
                <span class="eyebrow eyebrow-green" style="font-size:18px;">✓ 6-Digit Postal</span>
                <span class="eyebrow eyebrow-blue" style="font-size:18px;">/.well-known/ucp</span>
              </div>
            </div>
            <div class="col-6">
              <div id="s10-shot" class="ui-frame" style="height:490px;">
                <div class="ui-frame-bar"><span class="ui-dot" style="background:#EA4335;"></span><span class="ui-dot" style="background:#FBBC04;"></span><span class="ui-dot" style="background:#34A853;"></span><span class="ui-url">Signed AP2 Test Checkout Record · No Real Charge</span></div>
                <img src="assets/ui/receipt.png" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SCENE 11: CLOUD RUN CTA -->
      <div id="scene11" class="scene" data-layout-allow-overflow>
        <div class="scene-shell" style="align-items:center; text-align:center;">
          <div id="s11-lockup" style="display:inline-flex; align-items:center; gap:16px; background:#FFFFFF; border:2px solid var(--border-hairline); border-radius:999px; padding:14px 32px; box-shadow:0 12px 32px rgba(32,33,36,0.08);">
            <span class="brand-icon ico-g" style="width:36px; height:36px;"></span>
            <span class="brand-icon ico-gem" style="width:36px; height:36px;"></span>
            <span style="font-family:'Google Sans',sans-serif; font-size:28px; font-weight:700; color:var(--ink-primary);">Gemini 4 × Managed Agents × Google Cloud Run</span>
          </div>
          <h1 id="s11-title" class="h1-hero" style="font-size:88px; max-width:1440px;">CartLah. Caught before you pay.</h1>
          <p id="s11-sub" class="lead-copy" style="text-align:center; max-width:1100px;">Oat milk bundles, gentle baby laundry refills, dairy-free protein tubs, or custom live grounded Singapore searches—with zero personal data sent to the cloud.</p>
          <div id="s11-cta" class="g-card-blue" style="display:inline-flex; align-items:center; gap:24px; padding:20px 40px; border-radius:999px;">
            <span class="badge-solid-blue" style="font-size:22px; padding:10px 24px;">TRY LIVE · ZERO LOGIN</span>
            <span class="mono-num" style="font-size:28px; font-weight:700; color:var(--google-blue-ink);">cartlah-747498597082.asia-southeast1.run.app</span>
          </div>
        </div>
      </div>

      <div id="caption-rail">${captionDivsHtml}</div>
    </div>

    <script>
      window.__timelines = window.__timelines || {};
      var tl = gsap.timeline({ paused: true });

      tl.to(".orb", { scale: 1.09, x: 22, y: -16, duration: 6, ease: "sine.inOut", yoyo: true, repeat: 19 }, 0);

      // S1 (0.00s)
      tl.from("#s1-tag",   { y: 24, opacity: 0, duration: 0.45, ease: "power2.out" }, 0.18);
      tl.from("#s1-title", { y: 44, opacity: 0, duration: 0.65, ease: "power3.out" }, 0.30);
      tl.from("#s1-sub",   { y: 30, opacity: 0, duration: 0.55, ease: "expo.out" },   0.52);
      tl.from("#s1-card",  { x: 60, scale: 0.95, opacity: 0, duration: 0.70, ease: "back.out(1.2)" }, 0.40);
      tl.from("#s1-twist", { scale: 0.90, y: 28, opacity: 0, duration: 0.55, ease: "back.out(1.5)" }, ${Number((S[0].sceneStart + 5.1).toFixed(2))});

      // T1 -> S2 (Push Slide)
      tl.to("#scene1", { x: -1920, duration: 0.55, ease: "power3.inOut" }, ${S[1].sceneStart});
      tl.fromTo("#scene2", { x: 1920, opacity: 1, zIndex: 3 }, { x: 0, opacity: 1, zIndex: 3, duration: 0.55, ease: "power3.inOut" }, ${S[1].sceneStart});
      tl.set("#scene1", { opacity: 0 }, ${Number((S[1].sceneStart + 0.56).toFixed(2))});
      tl.from("#s2-tag",   { y: 22, opacity: 0, duration: 0.40, ease: "power2.out" },    ${Number((S[1].sceneStart + 0.25).toFixed(2))});
      tl.from("#s2-title", { y: 38, opacity: 0, duration: 0.55, ease: "power3.out" },    ${Number((S[1].sceneStart + 0.36).toFixed(2))});
      tl.from("#s2-c1",    { y: 50, opacity: 0, duration: 0.55, ease: "back.out(1.3)" }, ${Number((S[1].sceneStart + 1.10).toFixed(2))});
      tl.from("#s2-c2",    { y: 50, opacity: 0, duration: 0.55, ease: "expo.out" },      ${Number((S[1].sceneStart + 2.50).toFixed(2))});
      tl.from("#s2-c3",    { y: 50, opacity: 0, duration: 0.55, ease: "power4.out" },    ${Number((S[1].sceneStart + 4.10).toFixed(2))});

      // T2 -> S3 (Circle Iris)
      tl.fromTo("#scene3", { opacity: 1, zIndex: 4, clipPath: "circle(0% at 50% 50%)" }, { opacity: 1, zIndex: 4, clipPath: "circle(85% at 50% 50%)", duration: 0.60, ease: "power2.out" }, ${S[2].sceneStart});
      tl.set("#scene2", { opacity: 0 }, ${Number((S[2].sceneStart + 0.61).toFixed(2))});
      tl.from("#s3-pill",  { scale: 0.88, opacity: 0, duration: 0.45, ease: "back.out(1.4)" }, ${Number((S[2].sceneStart + 0.25).toFixed(2))});
      tl.from("#s3-title", { y: 42, opacity: 0, duration: 0.60, ease: "power3.out" },          ${Number((S[2].sceneStart + 0.36).toFixed(2))});
      tl.from("#s3-copy",  { y: 28, opacity: 0, duration: 0.55, ease: "power2.out" },          ${Number((S[2].sceneStart + 0.52).toFixed(2))});
      tl.from("#s3-shot",  { x: 55, opacity: 0, duration: 0.65, ease: "expo.out" },            ${Number((S[2].sceneStart + 0.48).toFixed(2))});
      tl.from("#s3-steps .step-card", { y: 36, opacity: 0, duration: 0.45, stagger: 0.12, ease: "power3.out" }, ${Number((S[2].sceneStart + 1.40).toFixed(2))});

      // T3 -> S4 (Crossfade + Scale)
      tl.to("#scene3", { scale: 1.03, opacity: 0, duration: 0.50, ease: "power2.inOut" }, ${S[3].sceneStart});
      tl.fromTo("#scene4", { scale: 0.97, opacity: 0, zIndex: 5 }, { scale: 1, opacity: 1, zIndex: 5, duration: 0.50, ease: "power2.inOut" }, ${Number((S[3].sceneStart + 0.06).toFixed(2))});
      tl.from("#s4-tag",   { x: -30, opacity: 0, duration: 0.45, ease: "power2.out" },   ${Number((S[3].sceneStart + 0.25).toFixed(2))});
      tl.from("#s4-title", { y: 36, opacity: 0, duration: 0.55, ease: "power3.out" },    ${Number((S[3].sceneStart + 0.36).toFixed(2))});
      tl.from("#s4-t1",    { x: -45, opacity: 0, duration: 0.55, ease: "expo.out" },     ${Number((S[3].sceneStart + 0.85).toFixed(2))});
      tl.from("#s4-t2",    { x: -45, opacity: 0, duration: 0.60, ease: "back.out(1.2)" },${Number((S[3].sceneStart + 3.20).toFixed(2))});
      tl.from("#s4-shot",  { x: 55, scale: 0.96, opacity: 0, duration: 0.65, ease: "power3.out" }, ${Number((S[3].sceneStart + 0.65).toFixed(2))});

      // T4 -> S5 (Vertical Push)
      tl.to("#scene4", { y: -1080, duration: 0.55, ease: "power3.inOut" }, ${S[4].sceneStart});
      tl.fromTo("#scene5", { y: 1080, opacity: 1, zIndex: 6 }, { y: 0, opacity: 1, zIndex: 6, duration: 0.55, ease: "power3.inOut" }, ${S[4].sceneStart});
      tl.set("#scene4", { opacity: 0 }, ${Number((S[4].sceneStart + 0.56).toFixed(2))});
      tl.from("#s5-tag",    { y: 24, opacity: 0, duration: 0.40, ease: "power2.out" }, ${Number((S[4].sceneStart + 0.24).toFixed(2))});
      tl.from("#s5-title",  { y: 38, opacity: 0, duration: 0.55, ease: "power3.out" }, ${Number((S[4].sceneStart + 0.35).toFixed(2))});
      tl.from("#s5-copy",   { y: 26, opacity: 0, duration: 0.50, ease: "expo.out" },   ${Number((S[4].sceneStart + 0.50).toFixed(2))});
      tl.from("#s5-stores .g-card", { scale: 0.90, y: 24, opacity: 0, duration: 0.45, stagger: 0.12, ease: "back.out(1.3)" }, ${Number((S[4].sceneStart + 1.15).toFixed(2))});
      tl.from("#s5-shot",   { x: 60, opacity: 0, duration: 0.65, ease: "power3.out" }, ${Number((S[4].sceneStart + 0.55).toFixed(2))});

      // T5 -> S6 (Push Slide)
      tl.to("#scene5", { x: -1920, duration: 0.55, ease: "power3.inOut" }, ${S[5].sceneStart});
      tl.fromTo("#scene6", { x: 1920, opacity: 1, zIndex: 7 }, { x: 0, opacity: 1, zIndex: 7, duration: 0.55, ease: "power3.inOut" }, ${S[5].sceneStart});
      tl.set("#scene5", { opacity: 0 }, ${Number((S[5].sceneStart + 0.56).toFixed(2))});
      tl.from("#s6-tag",   { y: 22, opacity: 0, duration: 0.40, ease: "power2.out" },    ${Number((S[5].sceneStart + 0.25).toFixed(2))});
      tl.from("#s6-title", { y: 38, opacity: 0, duration: 0.55, ease: "power3.out" },    ${Number((S[5].sceneStart + 0.36).toFixed(2))});
      tl.from("#s6-sh",    { y: 48, opacity: 0, duration: 0.55, ease: "back.out(1.3)" }, ${Number((S[5].sceneStart + 1.10).toFixed(2))});
      tl.from("#s6-lz",    { y: 48, scale: 0.94, opacity: 0, duration: 0.55, ease: "expo.out" }, ${Number((S[5].sceneStart + 5.20).toFixed(2))});
      tl.from("#s6-fp",    { y: 48, opacity: 0, duration: 0.55, ease: "power4.out" },    ${Number((S[5].sceneStart + 9.40).toFixed(2))});

      // T6 -> S7 (Diamond Iris)
      tl.fromTo("#scene7", { opacity: 1, zIndex: 8, clipPath: "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)" }, { opacity: 1, zIndex: 8, clipPath: "polygon(50% -30%, 130% 50%, 50% 130%, -30% 50%)", duration: 0.60, ease: "power2.out" }, ${S[6].sceneStart});
      tl.set("#scene6", { opacity: 0 }, ${Number((S[6].sceneStart + 0.61).toFixed(2))});
      tl.from("#s7-badge", { scale: 0.85, opacity: 0, duration: 0.45, ease: "back.out(1.6)" }, ${Number((S[6].sceneStart + 0.25).toFixed(2))});
      tl.from("#s7-title", { y: 42, opacity: 0, duration: 0.60, ease: "power3.out" },          ${Number((S[6].sceneStart + 0.36).toFixed(2))});
      tl.from("#s7-copy",  { y: 28, opacity: 0, duration: 0.55, ease: "power2.out" },          ${Number((S[6].sceneStart + 0.52).toFixed(2))});
      tl.from("#s7-math",  { scale: 0.92, y: 30, opacity: 0, duration: 0.60, ease: "back.out(1.4)" }, ${Number((S[6].sceneStart + 1.40).toFixed(2))});
      tl.from("#s7-shot",  { x: 60, opacity: 0, duration: 0.65, ease: "expo.out" },            ${Number((S[6].sceneStart + 0.50).toFixed(2))});

      // T7 -> S8 (Crossfade + Scale)
      tl.to("#scene7", { scale: 1.03, opacity: 0, duration: 0.50, ease: "power2.inOut" }, ${S[7].sceneStart});
      tl.fromTo("#scene8", { scale: 0.97, opacity: 0, zIndex: 9 }, { scale: 1, opacity: 1, zIndex: 9, duration: 0.50, ease: "power2.inOut" }, ${Number((S[7].sceneStart + 0.06).toFixed(2))});
      tl.from("#s8-tag",   { x: -28, opacity: 0, duration: 0.40, ease: "power2.out" }, ${Number((S[7].sceneStart + 0.24).toFixed(2))});
      tl.from("#s8-title", { y: 36, opacity: 0, duration: 0.55, ease: "power3.out" },  ${Number((S[7].sceneStart + 0.35).toFixed(2))});
      tl.from("#s8-term",  { y: 40, opacity: 0, duration: 0.60, ease: "expo.out" },    ${Number((S[7].sceneStart + 0.55).toFixed(2))});
      tl.from("#s8-term .term-line", { x: -20, opacity: 0, duration: 0.35, stagger: 0.22, ease: "power2.out" }, ${Number((S[7].sceneStart + 0.90).toFixed(2))});
      tl.from("#s8-c1",    { x: 45, opacity: 0, duration: 0.60, ease: "back.out(1.2)" }, ${Number((S[7].sceneStart + 1.20).toFixed(2))});

      // T8 -> S9 (Push Slide)
      tl.to("#scene8", { x: -1920, duration: 0.50, ease: "power3.in" }, ${S[8].sceneStart});
      tl.fromTo("#scene9", { x: 1920, opacity: 1, zIndex: 10 }, { x: 0, opacity: 1, zIndex: 10, duration: 0.55, ease: "power4.out" }, ${Number((S[8].sceneStart + 0.06).toFixed(2))});
      tl.set("#scene8", { opacity: 0 }, ${Number((S[8].sceneStart + 0.58).toFixed(2))});
      tl.from("#s9-tag",   { y: 22, opacity: 0, duration: 0.40, ease: "power2.out" },  ${Number((S[8].sceneStart + 0.25).toFixed(2))});
      tl.from("#s9-title", { y: 38, opacity: 0, duration: 0.55, ease: "power3.out" },  ${Number((S[8].sceneStart + 0.36).toFixed(2))});
      tl.from("#s9-lock",  { x: -45, opacity: 0, duration: 0.55, ease: "expo.out" },   ${Number((S[8].sceneStart + 0.65).toFixed(2))});
      tl.from("#s9-shot",  { x: 55, opacity: 0, duration: 0.65, ease: "power3.out" },  ${Number((S[8].sceneStart + 0.75).toFixed(2))});
      tl.from("#s9-block", { scale: 0.88, y: 28, opacity: 0, duration: 0.55, ease: "back.out(1.6)" }, ${Number((S[8].sceneStart + 5.60).toFixed(2))});

      // T9 -> S10 (Vertical Push)
      tl.to("#scene9", { y: -1080, duration: 0.55, ease: "power3.inOut" }, ${S[9].sceneStart});
      tl.fromTo("#scene10", { y: 1080, opacity: 1, zIndex: 11 }, { y: 0, opacity: 1, zIndex: 11, duration: 0.55, ease: "power3.inOut" }, ${S[9].sceneStart});
      tl.set("#scene9", { opacity: 0 }, ${Number((S[9].sceneStart + 0.56).toFixed(2))});
      tl.from("#s10-tag",   { y: 22, opacity: 0, duration: 0.40, ease: "power2.out" }, ${Number((S[9].sceneStart + 0.25).toFixed(2))});
      tl.from("#s10-title", { y: 38, opacity: 0, duration: 0.55, ease: "power3.out" }, ${Number((S[9].sceneStart + 0.36).toFixed(2))});
      tl.from("#s10-copy",  { y: 26, opacity: 0, duration: 0.50, ease: "expo.out" },   ${Number((S[9].sceneStart + 0.52).toFixed(2))});
      tl.from("#s10-pills .eyebrow", { scale: 0.86, opacity: 0, duration: 0.38, stagger: 0.10, ease: "back.out(1.4)" }, ${Number((S[9].sceneStart + 1.10).toFixed(2))});
      tl.from("#s10-shot",  { x: 55, opacity: 0, duration: 0.65, ease: "power3.out" }, ${Number((S[9].sceneStart + 0.60).toFixed(2))});

      // T10 -> S11 (Circle Iris)
      tl.fromTo("#scene11", { opacity: 1, zIndex: 12, clipPath: "circle(0% at 50% 50%)" }, { opacity: 1, zIndex: 12, clipPath: "circle(85% at 50% 50%)", duration: 0.65, ease: "power2.out" }, ${S[10].sceneStart});
      tl.set("#scene10", { opacity: 0 }, ${Number((S[10].sceneStart + 0.66).toFixed(2))});
      tl.from("#s11-lockup", { scale: 0.88, y: 24, opacity: 0, duration: 0.50, ease: "back.out(1.4)" }, ${Number((S[10].sceneStart + 0.25).toFixed(2))});
      tl.from("#s11-title",  { y: 46, opacity: 0, duration: 0.65, ease: "power3.out" },                 ${Number((S[10].sceneStart + 0.42).toFixed(2))});
      tl.from("#s11-sub",    { y: 30, opacity: 0, duration: 0.55, ease: "expo.out" },                   ${Number((S[10].sceneStart + 0.62).toFixed(2))});
      tl.from("#s11-cta",    { scale: 0.90, y: 26, opacity: 0, duration: 0.60, ease: "back.out(1.5)" }, ${Number((S[10].sceneStart + 0.95).toFixed(2))});

      // Synced Captions
      var caps = ${JSON.stringify(CAPTIONS)};
      for (var i = 0; i < caps.length; i++) {
        var c = caps[i];
        var sel = "#cap-" + i;
        var dur = Math.max(0.12, c.end - c.start);
        var fadeIn = Math.min(0.14, dur * 0.28);
        var fadeOut = Math.min(0.12, dur * 0.28);
        tl.fromTo(sel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: fadeIn, ease: "power2.out" }, c.start);
        tl.to(sel, { opacity: 0, y: -8, duration: fadeOut, ease: "power2.in" }, Number((c.end - fadeOut).toFixed(3)));
      }

      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;

fs.writeFileSync(path.join(ROOT, "index.html"), html, "utf8");
console.log(`Generated videos/cartlah-google-2m/index.html (${html.split("\\n").length} lines, ${html.length} bytes)`);
