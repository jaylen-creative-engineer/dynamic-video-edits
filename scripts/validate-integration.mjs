#!/usr/bin/env node
/**
 * Integration validation: sync default video from public/, typecheck, list compositions.
 *
 * Usage: npm run validate
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const defaultsPath = path.join(root, "src", "generated", "studio-defaults.json");

const VIDEO_EXT = new Set([
  ".mp4",
  ".mov",
  ".webm",
  ".mkv",
  ".m4v",
  ".avi",
]);

let chosen = "";
if (fs.existsSync(publicDir)) {
  const files = fs
    .readdirSync(publicDir)
    .filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()))
    .sort();
  if (files.length) chosen = files[0];
}

fs.mkdirSync(path.dirname(defaultsPath), { recursive: true });
fs.writeFileSync(
  defaultsPath,
  JSON.stringify({ videoSrc: chosen }, null, 2) + "\n",
  "utf8"
);

function run(label, cmd) {
  console.log(`\n— ${label}\n`);
  execSync(cmd, { cwd: root, stdio: "inherit", env: process.env });
}

try {
  run("TypeScript", "npx tsc --noEmit");
  run("Remotion compositions", "npx remotion compositions src/index.ts");
} catch (e) {
  process.exit(typeof e.status === "number" ? e.status : 1);
}

console.log("\n✓ Validation passed.\n");
if (chosen) {
  console.log(
    `Default Studio video (first match in public/, alphabetically): ${chosen}`
  );
  console.log(`Written to: src/generated/studio-defaults.json`);
  console.log("Next: npm run studio — the composition should load this file.\n");
} else {
  console.log(
    "No video found in public/ (.mp4, .mov, .webm, …). Add a file and run: npm run validate"
  );
  console.log(
    "Studio still works; set videoSrc in the props panel, or re-run after adding a file.\n"
  );
}
