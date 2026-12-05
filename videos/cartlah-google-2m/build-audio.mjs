import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname);
const PROMO_AUDIO = path.resolve(ROOT, "../cartlah-promo/audio");
const OUT_AUDIO = path.join(ROOT, "audio");
fs.mkdirSync(OUT_AUDIO, { recursive: true });

const timingRaw = JSON.parse(fs.readFileSync(path.join(PROMO_AUDIO, "timing.json"), "utf8"));
const transcriptRaw = JSON.parse(fs.readFileSync(path.join(PROMO_AUDIO, "transcript.json"), "utf8"));

const TARGET_TOTAL_SEC = 120.0;
const ATEMPO = 1.16; // Crisp keynote cadence, natural pitch preserved
const LEAD_IN_SEC = 0.45;
const SCENE_GAP_SEC = 0.46; // 10 transitions * 0.46s = 4.60s breathing room

const SCENE_TITLES = [
  "01 · Sticker Trap",
  "02 · Hidden SG Costs",
  "03 · Meet CartLah",
  "04 · Zero-PII Vault",
  "05 · Gemini 4 Search",
  "06 · Traps Caught",
  "07 · Verified Winner",
  "08 · Sandbox Proof",
  "09 · AP2 + HTTP 409",
  "10 · WebMCP + GPay",
  "11 · Live on Cloud Run",
];

const segFiles = [];
const scenes = [];
const mappedWords = [];

let cursor = 0.0;

for (let i = 0; i < timingRaw.segments.length; i++) {
  const seg = timingRaw.segments[i];
  const segIdx = i + 1;
  const segWav = path.join(OUT_AUDIO, `seg-${String(segIdx).padStart(2, "0")}.wav`);

  execFileSync("ffmpeg", [
    "-y",
    "-ss", String(seg.src_in),
    "-to", String(seg.src_out),
    "-i", path.join(PROMO_AUDIO, "vo-a.wav"),
    "-filter:a", `atempo=${ATEMPO},aresample=44100`,
    "-ac", "2",
    segWav,
  ], { stdio: "ignore" });

  const durOut = Number(
    execFileSync("ffprobe", [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      segWav,
    ], { encoding: "utf8" }).trim()
  );

  const sceneStart = Number(cursor.toFixed(3));
  const voStart = Number((sceneStart + (i === 0 ? LEAD_IN_SEC : 0.24)).toFixed(3));
  const voEnd = Number((voStart + durOut).toFixed(3));
  const isLast = i === timingRaw.segments.length - 1;
  const rawSceneEnd = isLast ? TARGET_TOTAL_SEC : Number((voEnd + SCENE_GAP_SEC).toFixed(3));
  const sceneDur = Number((rawSceneEnd - sceneStart).toFixed(3));

  scenes.push({
    scene: segIdx,
    label: SCENE_TITLES[i],
    sceneStart,
    sceneEnd: Number(rawSceneEnd.toFixed(3)),
    sceneDur,
    voStart,
    voEnd,
    voDur: Number(durOut.toFixed(3)),
  });

  // Map words belonging to [src_in - 0.05, src_out + 0.05] proportionally
  const origDur = Math.max(0.01, seg.src_out - seg.src_in);
  for (const w of transcriptRaw) {
    const mid = (w.start + w.end) / 2;
    const inSeg = i === 0
      ? mid <= seg.src_out + 0.02
      : isLast
        ? mid > seg.src_in - 0.02
        : mid > seg.src_in - 0.02 && mid <= seg.src_out + 0.02;
    if (!inSeg) continue;
    const relStart = Math.max(0, (w.start - seg.src_in) / origDur);
    const relEnd = Math.min(1, Math.max(relStart + 0.02, (w.end - seg.src_in) / origDur));
    mappedWords.push({
      scene: segIdx,
      text: w.text,
      start: Number((voStart + relStart * durOut).toFixed(3)),
      end: Number((voStart + relEnd * durOut).toFixed(3)),
    });
  }

  segFiles.push({ segWav, voStart });
  cursor = rawSceneEnd;
}

// Group words into clean 5-7 word Google-styled caption phrases per scene
const captionGroups = [];
for (const sc of scenes) {
  const scWords = mappedWords.filter((w) => w.scene === sc.scene);
  let buf = [];
  for (let i = 0; i < scWords.length; i++) {
    const w = scWords[i];
    buf.push(w);
    const endsSentence = /[.?!]$/.test(w.text);
    const endsClause = /[,;:]$/.test(w.text) && buf.length >= 4;
    if (buf.length >= 7 || endsSentence || endsClause || i === scWords.length - 1) {
      captionGroups.push({
        scene: sc.scene,
        text: buf.map((x) => x.text).join(" "),
        start: buf[0].start,
        end: Number(Math.min(sc.sceneEnd - 0.08, buf[buf.length - 1].end + 0.14).toFixed(3)),
      });
      buf = [];
    }
  }
}

// Build positioned voiceover track + ducked BGM mix of exact 120.000s
const inputs = ["-i", path.join(PROMO_AUDIO, "bgm.wav")];
const filterParts = [
  `[0:a]atrim=0:${TARGET_TOTAL_SEC},asetpts=PTS-STARTPTS,aresample=44100,volume=0.12,afade=t=in:st=0:d=1.2,afade=t=out:st=${TARGET_TOTAL_SEC - 2.4}:d=2.4[bgm]`,
];
const mixLabels = ["[bgm]"];

segFiles.forEach((item, idx) => {
  inputs.push("-i", item.segWav);
  const inIdx = idx + 1;
  const delayMs = Math.round(item.voStart * 1000);
  const lbl = `[v${inIdx}]`;
  filterParts.push(`[${inIdx}:a]adelay=${delayMs}|${delayMs},volume=1.05${lbl}`);
  mixLabels.push(lbl);
});

filterParts.push(
  `${mixLabels.join("")}amix=inputs=${mixLabels.length}:normalize=0:dropout_transition=0,alimiter=limit=0.95,apad=whole_dur=${TARGET_TOTAL_SEC},atrim=0:${TARGET_TOTAL_SEC}[out]`
);

const mixWav = path.join(OUT_AUDIO, "mix-120s.wav");
const mixMp3 = path.join(OUT_AUDIO, "mix-120s.mp3");

execFileSync("ffmpeg", [
  "-y",
  ...inputs,
  "-filter_complex", filterParts.join(";"),
  "-map", "[out]",
  "-ar", "44100",
  "-ac", "2",
  mixWav,
], { stdio: "ignore" });

execFileSync("ffmpeg", [
  "-y",
  "-i", mixWav,
  "-c:a", "libmp3lame",
  "-b:a", "192k",
  mixMp3,
], { stdio: "ignore" });

// Clean up intermediate segment wavs
for (const item of segFiles) {
  fs.unlinkSync(item.segWav);
}

const finalDur = Number(
  execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    mixMp3,
  ], { encoding: "utf8" }).trim()
);

const plan = {
  totalDurationSec: TARGET_TOTAL_SEC,
  measuredAudioSec: finalDur,
  atempo: ATEMPO,
  scenes,
  captionGroups,
};

fs.writeFileSync(path.join(OUT_AUDIO, "plan-120s.json"), JSON.stringify(plan, null, 2));
console.log(`Built mix-120s.mp3 (${finalDur.toFixed(2)}s) | ${scenes.length} scenes | ${captionGroups.length} caption groups`);
for (const s of scenes) {
  console.log(`  S${String(s.scene).padStart(2, "0")} [${s.sceneStart.toFixed(2)}s -> ${s.sceneEnd.toFixed(2)}s] (${s.sceneDur.toFixed(2)}s) ${s.label}`);
}
