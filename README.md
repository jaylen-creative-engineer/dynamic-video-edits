# dynamic-video-edits

Programmatic video editing powered by [Remotion](https://remotion.dev). You describe a change in plain language — an AI agent writes the code or config — and a render proves the result. No manual design tools required.

---

## How it works

```
describe intent → agent edits repo files → render proves it
```

There are three layers, depending on what kind of edit you want:

| You want to change… | Agent edits | Command to verify |
|---------------------|-------------|-------------------|
| The creative plan (hook, beats, shot list, visual direction) | `project/briefs/*.json` | Editor UI → Brief stage (`npm run editor` + `npm run server`) |
| Timeline structure (cuts, trims, transitions, captions) | `project/edit-spec.json` | `npm run render:spec` |
| Visual design (typography, motion, overlays, branding, new layers) | `src/VideoEditComposition.jsx` or `src/programmatic/` | `npm run render:spec` or `npm run studio` |

---

## Idea → Brief → Edit (the upstream workflow)

The editor (`npm run editor`) opens on an **Idea** screen: describe a post, paste any
research, pick a format (short-form 9:16 or talking-head 16:9) and a target length.

With the render server running and `ANTHROPIC_API_KEY` set, **Build the brief** calls
Claude and returns a structured production brief — concept, scroll-stopping hook,
narrative beats, a shootable shot list, visual language (palette/mood/movement),
wardrobe direction, edit rhythm, and Remotion handoff hints (composition + caption
style). Without an API key you get a blank template brief instead.

The **Brief** stage is for review: every field is editable, shots carry a status
(`planned → captured → placed`) so you can come back after shooting and track what
you have. **Send to edit** seeds the timeline — captions from your hook + beats, one
trim block per shot — and the **Edit** stage's Shots panel lets you mark shots
captured and place them at the playhead. Export writes `project/edit-spec.json`,
which renders via `npm run render:spec`.

```bash
export ANTHROPIC_API_KEY=sk-ant-...   # enables AI brief generation
npm run server                        # render + brief API on :3001
npm run editor                        # UI on :5173
```

Briefs are saved as JSON under `project/briefs/` — see `project/brief.example.json`
for the schema.

---

## Prerequisites

- **Node.js** 18+
- **npm** 9+ (workspaces)
- Source video placed under `public/` (e.g. `public/interview.mp4`)

---

## Setup

```bash
# From repo root
npm install
npm run validate      # typecheck + list compositions + sync default video
```

`validate` picks the first video file in `public/` alphabetically and sets it as the default in Studio. Re-run it whenever you add a new video.

---

## Workflow

### 1. Place assets

Put your source video under `public/`:

```
public/
  interview.mp4
```

### 2. (Optional) Convert transcript to captions

Export an SRT file from your transcription tool (e.g. Whisper, Descript, Rev), then run:

```bash
node scripts/srt-to-captions.mjs \
  --input project/transcript.srt \
  --out project/captions.from-srt.json
```

### 3. Write the edit spec

Copy the example and fill it in:

```bash
cp project/edit-spec.example.json project/edit-spec.json
```

`project/edit-spec.json` controls **what happens when**:

```json
{
  "assets": { "video": "interview.mp4" },
  "timing": { "fps": 30, "durationHintSec": 45 },
  "captions": [ { "start": 0, "end": 3, "text": "Opening line." } ],
  "edits": [
    { "type": "trim", "startTime": 0, "endTime": 45, "label": "Main clip" },
    { "type": "transition", "startTime": 43, "endTime": 45, "transition": "fade", "label": "Fade out" }
  ],
  "output": { "file": "out/render.mp4" }
}
```

Or simply describe what you want in chat and the agent will write this file for you.

### 4. Describe visual changes in chat

For anything that is **look, feel, or design**, describe it:

> "Make captions feel like broadcast — bold white text, solid pill, word-level emphasis."

> "Add a lower third with the speaker's name that slides in from the bottom."

> "When the subject says the keyword, flash it full-screen for half a second."

The agent edits `src/VideoEditComposition.jsx` or adds a new component under `src/programmatic/`.

### 5. Render and verify

```bash
npm run render:spec   # renders project/edit-spec.json → out/render.mp4
npm run studio        # opens Remotion Studio for interactive preview
```

---

## Commands

| Command | What it does |
|---------|-------------|
| `npm run validate` | Typecheck + list compositions + sync default videoSrc from `public/` |
| `npm run studio` | Open Remotion Studio (interactive preview, scrub timeline) |
| `npm run render:spec` | Render `project/edit-spec.json` → `out/render.mp4` |
| `npm run editor` | Start the browser-based editor UI (port 5173) |
| `npm run server` | Start the local render API server (port 3001) |

---

## Adding a new composition

Register it in `src/Root.tsx`:

```tsx
<Composition
  id="MyNewComposition"
  component={MyComponent}
  fps={30}
  width={1080}
  height={1920}
  durationInFrames={900}
  defaultProps={{ ... }}
/>
```

Then reference it in `edit-spec.json` as `"composition": "MyNewComposition"`.

---

## What this is good for

- Transcript-driven caption timing and styling
- Programmatic cuts, trims, and transitions
- Branded overlays, lower thirds, chapter cards
- Typography-driven motion graphics
- Iterating on visual design through description, not clicks

## What needs a second tool

- **Subject segmentation / depth compositing** — placing graphics *behind* a person requires a pre-processing step (background removal via tools like RunwayML, After Effects roto, or a segmentation model) to produce a subject mask. Once you have the mask, Remotion can composite layers around it.
- **Complex audio post-production** — EQ, compression, noise reduction, and generative music belong in a DAW (Logic Pro, DaVinci Resolve Fairlight) or a dedicated tool (ElevenLabs for voice, Suno/Udio for music). Remotion handles audio *synchronization* and basic volume/fade well, but it is not an audio editor.

---

## Project structure

```
public/              ← source videos and assets (gitignored for .mp4/.mov)
project/
  briefs/            ← saved production briefs (Idea → Brief stage output)
  brief.example.json ← brief schema example
  edit-spec.json     ← your edit (copy from edit-spec.example.json)
  transcript.srt     ← optional SRT transcript
scripts/
  srt-to-captions.mjs
  render-from-edit-spec.mjs
  validate-integration.mjs
src/
  index.ts           ← Remotion entry point
  Root.tsx           ← composition registry
  VideoEditComposition.jsx  ← main composition (captions, trims, transitions, effects)
  programmatic/      ← new AI-authored layers go here
  generated/         ← auto-generated defaults (do not edit by hand)
editor/              ← browser-based editor UI (Vite + React)
render-server/       ← local Express render API
out/                 ← rendered output (gitignored)
```
