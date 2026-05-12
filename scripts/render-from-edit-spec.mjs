#!/usr/bin/env node
/**
 * Renders a composition from project/edit-spec.json (path override = first argument).
 *
 * Supported compositions (spec.composition):
 *   "VideoEdit"        — single-video edit with captions, trims, effects
 *   "VideoEditVertical"— same, 9:16
 *   "SplitScreen"      — top/bottom split with separate top media + captioned bottom video
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const specPath = path.resolve(process.argv[2] || path.join(root, "project", "edit-spec.json"));

if (!fs.existsSync(specPath)) {
  const isDefaultPath = !process.argv[2];
  console.error(`Missing ${specPath}`);
  if (isDefaultPath) {
    console.error(
      "Create it from an example (from repo root):\n" +
        "  cp project/edit-spec.example.json project/edit-spec.json\n" +
        "  # or split-screen:\n" +
        "  cp project/edit-spec.split-screen.example.json project/edit-spec.json"
    );
  }
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const composition = spec.composition ?? "VideoEdit";
const fps = spec.timing?.fps ?? 30;
const durationHintSec = spec.timing?.durationHintSec;
const width = spec.frame?.width;
const height = spec.frame?.height;

// ── Build props based on composition type ─────────────────────────────────────

let props;

if (composition === "SplitScreen") {
  props = {
    bottomVideo: spec.assets?.bottomVideo ?? "",
    topMedia: spec.assets?.topMedia ?? null,
    captions: spec.captions ?? [],
    fps,
    ...(spec.splitRatio != null && { splitRatio: spec.splitRatio }),
    ...(spec.gap != null && { gap: spec.gap }),
    ...(spec.captionStyle != null && { captionStyle: spec.captionStyle }),
    ...(width != null && { width }),
    ...(height != null && { height }),
    ...(durationHintSec != null && { durationHintSec }),
  };
} else {
  // VideoEdit / VideoEditVertical (and any future single-video compositions)
  props = {
    videoSrc: spec.assets?.video ?? "",
    captions: spec.captions ?? [],
    edits: spec.edits ?? [],
    fps,
    ...(spec.captionStyle != null && { captionStyle: spec.captionStyle }),
    ...(width != null && { width }),
    ...(height != null && { height }),
    ...(durationHintSec != null && { durationHintSec }),
  };
}

// ── Render ────────────────────────────────────────────────────────────────────

const outRel = spec.output?.file ?? "out/render.mp4";
const outAbs = path.isAbsolute(outRel) ? outRel : path.join(root, outRel);
fs.mkdirSync(path.dirname(outAbs), { recursive: true });

const propsJson = JSON.stringify(props);
const args = [
  "remotion",
  "render",
  "src/index.ts",
  composition,
  outRel,
  "--props",
  propsJson,
];

console.log(`Rendering composition: ${composition} → ${outRel}`);
const r = spawnSync("npx", args, { cwd: root, stdio: "inherit", env: process.env });
process.exit(r.status ?? 1);
