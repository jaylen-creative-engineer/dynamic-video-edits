#!/usr/bin/env node
/**
 * Converts SRT subtitles to a JSON array compatible with VideoEdit captions.
 *
 * Usage:
 *   node scripts/srt-to-captions.mjs --input project/transcript.srt --out project/captions.from-srt.json
 */

import fs from "fs";
import path from "path";

function parseArgs(argv) {
  const out = { input: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--input" && argv[i + 1]) out.input = argv[++i];
    else if (a === "--out" && argv[i + 1]) out.out = argv[++i];
  }
  return out;
}

function timeToSec(t) {
  const m = t.trim().match(/^(\d+):(\d+):(\d+)[.,](\d+)$/);
  if (!m) return 0;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const s = Number(m[3]);
  const frac = m[4].padEnd(3, "0").slice(0, 3);
  return h * 3600 + min * 60 + s + Number(frac) / 1000;
}

function parseSrt(content) {
  const captions = [];
  const blocks = content.replace(/\r\n/g, "\n").trim().split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.split("\n").filter(Boolean);
    if (lines.length < 2) continue;
    let i = 0;
    if (/^\d+$/.test(lines[0])) i = 1;
    const timing = lines[i];
    const m = timing.match(
      /(\d+:\d+:\d+[.,]\d+)\s*-->\s*(\d+:\d+:\d+[.,]\d+)/
    );
    if (!m) continue;
    const start = timeToSec(m[1].replace(",", "."));
    const end = timeToSec(m[2].replace(",", "."));
    const text = lines
      .slice(i + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!text) continue;
    captions.push({ start, end, text });
  }
  return captions;
}

const { input, out } = parseArgs(process.argv);
if (!input || !out) {
  console.error(
    "Usage: node scripts/srt-to-captions.mjs --input <file.srt> --out <out.json>"
  );
  process.exit(1);
}

const absIn = path.resolve(input);
const absOut = path.resolve(out);
const raw = fs.readFileSync(absIn, "utf8");
const captions = parseSrt(raw);
fs.mkdirSync(path.dirname(absOut), { recursive: true });
fs.writeFileSync(absOut, JSON.stringify(captions, null, 2) + "\n", "utf8");
console.log(`Wrote ${captions.length} captions → ${absOut}`);
