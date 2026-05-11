#!/usr/bin/env node
/**
 * Renders VideoEdit from project/edit-spec.json (path override = first argument).
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const specPath = path.resolve(process.argv[2] || path.join(root, "project", "edit-spec.json"));

if (!fs.existsSync(specPath)) {
  console.error(`Missing ${specPath}\nCopy project/edit-spec.example.json to project/edit-spec.json`);
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const videoSrc = spec.assets?.video ?? "";
const fps = spec.timing?.fps ?? 30;
const durationHintSec = spec.timing?.durationHintSec;
const width = spec.frame?.width;
const height = spec.frame?.height;

const props = {
  videoSrc,
  captions: spec.captions ?? [],
  edits: spec.edits ?? [],
  fps,
  ...(width != null && { width }),
  ...(height != null && { height }),
  ...(durationHintSec != null && { durationHintSec }),
};

const composition = spec.composition ?? "VideoEdit";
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

const r = spawnSync("npx", args, { cwd: root, stdio: "inherit", env: process.env });
process.exit(r.status ?? 1);
