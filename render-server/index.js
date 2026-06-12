/**
 * cut.remotion — Local Render Server
 *
 * From repo root: npm run server
 *
 * The UI sends POST /render with the JSON config.
 * This server saves uploads to ./public/uploads/, runs the Remotion render,
 * and streams progress via Server-Sent Events on GET /render/progress/:id
 */

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { bundle } = require("@remotion/bundler");
const { renderMedia, selectComposition } = require("@remotion/renderer");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3001;

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "50mb" }));
app.use("/public", express.static(path.join(__dirname, "public")));

const upload = multer({
  dest: path.join(__dirname, "public", "uploads"),
  limits: { fileSize: 500 * 1024 * 1024 },
});

["public/uploads", "public/out"].forEach((dir) => {
  fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
});

app.use(require("./briefs"));

// Write project/edit-spec.json so the brief/editor hands off directly to
// `npm run render:spec` (the repo's spec-driven render pipeline).
app.post("/edit-spec", (req, res) => {
  const spec = req.body;
  if (!spec || typeof spec !== "object") {
    return res.status(400).json({ error: "Body must be an edit-spec JSON object" });
  }
  const specPath = path.resolve(__dirname, "..", "project", "edit-spec.json");
  fs.writeFileSync(specPath, JSON.stringify(spec, null, 2));
  res.json({ ok: true, path: "project/edit-spec.json" });
});

const jobs = new Map();

app.post("/upload", upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file provided" });

  const ext = path.extname(req.file.originalname) || ".mp4";
  const newName = `${uuidv4()}${ext}`;
  const newPath = path.join(__dirname, "public", "uploads", newName);

  fs.renameSync(req.file.path, newPath);

  res.json({
    filename: newName,
    url: `http://localhost:${PORT}/public/uploads/${newName}`,
  });
});

app.post("/render", async (req, res) => {
  const config = req.body;
  const jobId = uuidv4();

  jobs.set(jobId, {
    status: "queued",
    progress: 0,
    outputUrl: null,
    error: null,
    config,
  });

  res.json({ jobId });

  runRender(jobId, config).catch((err) => {
    console.error(`[${jobId}] Render failed:`, err.message);
    const job = jobs.get(jobId);
    if (job) {
      job.status = "error";
      job.error = err.message;
    }
  });
});

app.get("/render/progress/:id", (req, res) => {
  const { id } = req.params;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  const interval = setInterval(() => {
    const job = jobs.get(id);
    if (!job) {
      send({ status: "not_found" });
      clearInterval(interval);
      res.end();
      return;
    }

    send({
      status: job.status,
      progress: job.progress,
      outputUrl: job.outputUrl,
      error: job.error,
    });

    if (["done", "error"].includes(job.status)) {
      clearInterval(interval);
      res.end();
    }
  }, 500);

  req.on("close", () => clearInterval(interval));
});

app.get("/jobs", (req, res) => {
  const list = [...jobs.entries()].map(([id, job]) => ({
    id,
    status: job.status,
    progress: job.progress,
    outputUrl: job.outputUrl,
    error: job.error,
    project: job.config?.project,
  }));
  res.json(list);
});

app.delete("/jobs/:id", (req, res) => {
  jobs.delete(req.params.id);
  res.json({ ok: true });
});

async function runRender(jobId, config) {
  const job = jobs.get(jobId);
  job.status = "bundling";
  console.log(`[${jobId}] Bundling Remotion...`);

  const entryPoint = path.resolve(__dirname, "..", "src", "index.ts");

  if (!fs.existsSync(entryPoint)) {
    throw new Error(
      `Remotion entry point not found: ${entryPoint}\n` +
        `Create src/index.ts at the repo root.`
    );
  }

  const bundleLocation = await bundle({
    entryPoint,
    webpackOverride: (c) => c,
  });

  job.status = "rendering";
  console.log(`[${jobId}] Rendering...`);

  const outputFile = path.join(
    __dirname,
    "public",
    "out",
    `${config.project || jobId}.mp4`
  );

  const fps = config.fps || 30;
  const durationHintSec =
    typeof config.video?.durationSec === "number"
      ? config.video.durationSec
      : config.durationInFrames
        ? config.durationInFrames / fps
        : 30;

  const inputProps = {
    videoSrc: config.video?.name
      ? `http://localhost:${PORT}/public/uploads/${config.video.name}`
      : "",
    captions: config.captions || [],
    edits: config.edits || [],
    fps,
    width: config.width,
    height: config.height,
    durationHintSec,
  };

  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: config.remotion?.composition || "VideoEdit",
    inputProps,
  });

  await renderMedia({
    composition: {
      ...composition,
      durationInFrames: config.durationInFrames || composition.durationInFrames,
      fps: config.fps || composition.fps,
      width: config.width || composition.width,
      height: config.height || composition.height,
    },
    serveUrl: bundleLocation,
    codec: config.remotion?.codec || "h264",
    outputLocation: outputFile,
    inputProps,
    onProgress: ({ progress }) => {
      job.progress = Math.round(progress * 100);
    },
  });

  job.status = "done";
  job.progress = 100;
  job.outputUrl = `http://localhost:${PORT}/public/out/${
    config.project || jobId
  }.mp4`;
  console.log(`[${jobId}] Done → ${job.outputUrl}`);
}

app.listen(PORT, () => {
  console.log(`\ncut.remotion render server`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   POST /upload   POST /render   POST /edit-spec`);
  console.log(`   POST /brief/generate   GET/POST /briefs`);
  console.log(`   GET  /render/progress/:id   GET /jobs`);
  console.log(
    process.env.ANTHROPIC_API_KEY
      ? `   Brief generation: Claude (claude-opus-4-8)\n`
      : `   Brief generation: TEMPLATE ONLY — set ANTHROPIC_API_KEY for AI briefs\n`
  );
});
