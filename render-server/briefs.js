/**
 * cut.remotion — Production Brief routes ("Callsheet")
 *
 * Turns a raw idea (+ optional pasted research) into a structured,
 * agent-readable production brief that feeds the Remotion edit pipeline.
 *
 *   POST /brief/generate   { idea, research?, format?, durationTargetSec? }
 *   GET  /briefs           list saved briefs
 *   GET  /briefs/:id       load one brief
 *   POST /briefs/:id       save (upsert) a brief
 *   DELETE /briefs/:id
 *
 * Briefs are stored as JSON files under <repo>/project/briefs/.
 * Generation uses the Anthropic API when ANTHROPIC_API_KEY is set;
 * otherwise it returns a blank template brief so the UI still works.
 */

const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const BRIEFS_DIR = path.resolve(__dirname, "..", "project", "briefs");
fs.mkdirSync(BRIEFS_DIR, { recursive: true });

// ─── Brief JSON schema (structured outputs) ──────────────────────────────────

const SHOT_TYPES = [
  "talking-head",
  "b-roll",
  "screen-recording",
  "insert",
  "text-card",
  "archival",
];

const COMPOSITIONS = ["VideoEdit", "VideoEditVertical", "SplitScreen"];
const CAPTION_STYLES = ["default", "broadcast", "documentary", "social", "minimal"];

const BRIEF_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "concept",
    "format",
    "duration_target_sec",
    "narrative_arc",
    "shot_list",
    "visual_language",
    "wardrobe_direction",
    "edit_rhythm",
    "remotion_hints",
  ],
  properties: {
    concept: {
      type: "string",
      description: "One-paragraph statement of the video's core idea and why it lands.",
    },
    format: { type: "string", enum: ["short-form", "talking-head"] },
    duration_target_sec: { type: "number" },
    narrative_arc: {
      type: "object",
      additionalProperties: false,
      required: ["hook", "beats", "resolution"],
      properties: {
        hook: {
          type: "string",
          description:
            "The exact opening line/moment for the first 3 seconds. Written to stop the scroll.",
        },
        beats: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["label", "summary", "est_duration_sec"],
            properties: {
              label: { type: "string", description: "Short beat name, e.g. 'The turn'." },
              summary: {
                type: "string",
                description: "What is said/shown in this beat, 1-2 sentences.",
              },
              est_duration_sec: { type: "number" },
            },
          },
        },
        resolution: {
          type: "string",
          description: "The payoff / CTA — how the video closes.",
        },
      },
    },
    shot_list: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "beat", "description", "shot_type", "framing", "est_duration_sec", "notes"],
        properties: {
          id: { type: "string", description: "Stable id like 'shot-01'." },
          beat: { type: "string", description: "Label of the narrative beat this shot serves." },
          description: { type: "string", description: "What to capture, specific enough to shoot from." },
          shot_type: { type: "string", enum: SHOT_TYPES },
          framing: { type: "string", description: "e.g. 'MCU, eye level, subject left third'." },
          est_duration_sec: { type: "number" },
          notes: { type: "string", description: "Direction: energy, delivery, props, location." },
        },
      },
    },
    visual_language: {
      type: "object",
      additionalProperties: false,
      required: ["palette", "mood", "movement"],
      properties: {
        palette: {
          type: "array",
          items: { type: "string" },
          description: "3-5 hex colors. Saturated, high-contrast.",
        },
        mood: { type: "string" },
        movement: { type: "string", description: "Camera + edit motion language." },
      },
    },
    wardrobe_direction: { type: "string" },
    edit_rhythm: {
      type: "object",
      additionalProperties: false,
      required: ["pacing", "transitions", "music_direction"],
      properties: {
        pacing: { type: "string" },
        transitions: { type: "array", items: { type: "string" } },
        music_direction: { type: "string" },
      },
    },
    remotion_hints: {
      type: "object",
      additionalProperties: false,
      required: ["composition", "captionStyle", "fps", "width", "height"],
      properties: {
        composition: { type: "string", enum: COMPOSITIONS },
        captionStyle: { type: "string", enum: CAPTION_STYLES },
        fps: { type: "number" },
        width: { type: "number" },
        height: { type: "number" },
      },
    },
  },
};

const SYSTEM_PROMPT = `You are a creative director and senior video producer for short-form and talking-head content. You turn raw ideas and pasted research into tight, shootable production briefs.

Rules:
- The hook is everything. Write the actual opening line, not a description of one. It must create an open loop or a sharp claim within 3 seconds.
- Beats must add up to roughly the duration target. Short-form means fast: most beats 4-10 seconds.
- Shots must be concrete enough that someone could film from the list alone: framing, subject, action.
- Use research the user pastes: pull specific numbers, quotes, and findings into beats and shots (e.g. a text-card or insert shot showing the stat).
- Visual language palette: saturated, high-contrast colors that pop on a phone screen.
- remotion_hints map to a real pipeline:
  - composition: "VideoEditVertical" (1080x1920) for short-form Reels/TikTok, "VideoEdit" (1920x1080) for landscape talking-head, "SplitScreen" (1920x1080) when commentary plays against source footage/research imagery.
  - captionStyle: "social" (oversized, no bg) for short-form, "broadcast" for news/analysis energy, "documentary" for cinematic essay, "default" for interviews, "minimal" for understated.
  - fps 30 unless there is a reason otherwise; width/height must match the composition choice.
- Shot ids are sequential: shot-01, shot-02, ...
- Every shot's "beat" field must exactly match one of the narrative_arc beat labels.`;

// ─── Generation ───────────────────────────────────────────────────────────────

function buildUserPrompt({ idea, research, format, durationTargetSec, notes }) {
  const parts = [`IDEA / POST CONCEPT:\n${idea.trim()}`];
  if (research && research.trim()) {
    parts.push(`PASTED RESEARCH / SOURCE MATERIAL:\n${research.trim()}`);
  }
  parts.push(
    `TARGET FORMAT: ${format === "talking-head" ? "Talking head / vlog (landscape)" : "Short-form vertical (Reels/TikTok)"}`
  );
  parts.push(`TARGET DURATION: ~${durationTargetSec} seconds`);
  if (notes && notes.trim()) parts.push(`EXTRA DIRECTION FROM CREATOR:\n${notes.trim()}`);
  parts.push("Produce the production brief.");
  return parts.join("\n\n");
}

// Workflow fields the model doesn't own — added after generation so the
// editor can track shooting progress per shot.
function withWorkflowFields(brief) {
  return {
    ...brief,
    shot_list: (brief.shot_list || []).map((s) => ({
      status: "planned", // planned | captured | placed
      asset: null, //       filename under public/ once captured
      ...s,
    })),
  };
}

function templateBrief({ idea, format, durationTargetSec }) {
  const vertical = format !== "talking-head";
  return withWorkflowFields({
    concept: idea.trim(),
    format: vertical ? "short-form" : "talking-head",
    duration_target_sec: durationTargetSec,
    narrative_arc: {
      hook: "",
      beats: [
        { label: "Setup", summary: "", est_duration_sec: 8 },
        { label: "The turn", summary: "", est_duration_sec: 12 },
        { label: "Payoff", summary: "", est_duration_sec: 10 },
      ],
      resolution: "",
    },
    shot_list: [
      {
        id: "shot-01",
        beat: "Setup",
        description: "Talking head — deliver the hook straight to lens.",
        shot_type: "talking-head",
        framing: "MCU, eye level",
        est_duration_sec: 8,
        notes: "",
      },
      {
        id: "shot-02",
        beat: "The turn",
        description: "B-roll supporting the core claim.",
        shot_type: "b-roll",
        framing: "",
        est_duration_sec: 12,
        notes: "",
      },
      {
        id: "shot-03",
        beat: "Payoff",
        description: "Talking head — resolution and CTA.",
        shot_type: "talking-head",
        framing: "MCU, slight push-in",
        est_duration_sec: 10,
        notes: "",
      },
    ],
    visual_language: { palette: ["#FFD60A", "#FF3B30", "#3E8BFF"], mood: "", movement: "" },
    wardrobe_direction: "",
    edit_rhythm: { pacing: "", transitions: ["cut"], music_direction: "" },
    remotion_hints: {
      composition: vertical ? "VideoEditVertical" : "VideoEdit",
      captionStyle: vertical ? "social" : "default",
      fps: 30,
      width: vertical ? 1080 : 1920,
      height: vertical ? 1920 : 1080,
    },
  });
}

async function generateWithClaude(input) {
  const Anthropic = require("@anthropic-ai/sdk");
  const client = new Anthropic();

  const stream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    system: SYSTEM_PROMPT,
    output_config: { format: { type: "json_schema", schema: BRIEF_SCHEMA } },
    messages: [{ role: "user", content: buildUserPrompt(input) }],
  });

  const message = await stream.finalMessage();
  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  return withWorkflowFields(JSON.parse(text));
}

router.post("/brief/generate", async (req, res) => {
  const { idea, research = "", format = "short-form", durationTargetSec = 45, notes = "" } =
    req.body || {};

  if (!idea || !idea.trim()) {
    return res.status(400).json({ error: "Field 'idea' is required" });
  }

  const input = { idea, research, format, durationTargetSec, notes };

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.json({
      brief: templateBrief(input),
      source: "template",
      warning: "ANTHROPIC_API_KEY not set — returned a blank template brief.",
    });
  }

  try {
    const brief = await generateWithClaude(input);
    res.json({ brief, source: "claude" });
  } catch (err) {
    console.error("[brief/generate] failed:", err.message);
    res.status(502).json({ error: `Brief generation failed: ${err.message}` });
  }
});

// ─── Storage ──────────────────────────────────────────────────────────────────

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "brief";
}

function briefPath(id) {
  return path.join(BRIEFS_DIR, `${slugify(id)}.json`);
}

router.get("/briefs", (req, res) => {
  const files = fs
    .readdirSync(BRIEFS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const full = path.join(BRIEFS_DIR, f);
      const stat = fs.statSync(full);
      let concept = "";
      try {
        concept = JSON.parse(fs.readFileSync(full, "utf8")).concept || "";
      } catch {
        /* unreadable brief still gets listed */
      }
      return { id: f.replace(/\.json$/, ""), concept, updatedAt: stat.mtimeMs };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
  res.json(files);
});

router.get("/briefs/:id", (req, res) => {
  const file = briefPath(req.params.id);
  if (!fs.existsSync(file)) return res.status(404).json({ error: "Brief not found" });
  res.json(JSON.parse(fs.readFileSync(file, "utf8")));
});

router.post("/briefs/:id", (req, res) => {
  const id = slugify(req.params.id);
  fs.writeFileSync(briefPath(id), JSON.stringify(req.body, null, 2));
  res.json({ ok: true, id });
});

router.delete("/briefs/:id", (req, res) => {
  const file = briefPath(req.params.id);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  res.json({ ok: true });
});

module.exports = router;
