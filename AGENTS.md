# Programmatic video edits — agent & human workflow

This repo is built so **intent becomes files**, then **files become pixels**. The human (or product) supplies vision in words; the AI's job is to **implement that vision in this repository**, not only to describe edits in chat.

## Production briefs (upstream of the edit spec)

`project/briefs/*.json` hold structured production briefs — concept, hook, narrative
beats, shot list (with per-shot `status`: `planned`/`captured`/`placed` and an `asset`
slot), visual language, wardrobe, edit rhythm, and `remotion_hints` that map to real
compositions/caption styles. Schema example: `project/brief.example.json`.

- Briefs are generated in the editor's **Idea** stage (`POST /brief/generate` on the
  render server, Claude-backed when `ANTHROPIC_API_KEY` is set; schema lives in
  `render-server/briefs.js`).
- The editor's **Brief** stage edits them; **Send to edit** converts a brief into an
  edit-spec (captions seeded from hook/beats, one trim per shot — see
  `editor/src/lib/brief.js` → `briefToEditSpec`).
- An agent asked to "plan a video" or "build a shot list" should write/edit a brief
  file directly; an agent asked to change timing/cuts edits `project/edit-spec.json`.

## The loop

1. **Resources** live in the repo: put source video and static assets under `public/` (for example `public/interview.mp4`). Reference them by **filename only** in specs (for example `interview.mp4`) so Remotion `staticFile()` resolves correctly.
2. **Specification** lives in machine-editable JSON: prefer `project/edit-spec.json` (copy from one of the examples below). Treat this as the contract between "what to do" and the render pipeline.
3. **Transcript-driven timing** can start from `project/transcript.srt` (or any SRT export). Convert to caption JSON with:
   - `node scripts/srt-to-captions.mjs --input project/transcript.srt --out project/captions.from-srt.json`
   - Merge the resulting `captions` array into `project/edit-spec.json` (or paste into the editor UI). Use transcript times for **cuts, caption windows, and labeled sections** the user asks for.
4. **Design without being a designer**: visual changes belong in **code** the AI can edit:
   - **Global look** (caption style, typography, colors): edit `src/VideoEditComposition.jsx` — see `CaptionOverlay`, `OverlayBlock`, `EffectBlock`.
   - **New compositions** (split-screen, lower thirds, chapter titles): add components under `src/programmatic/` and register them in `src/Root.tsx`.
5. **Validate the integration** (TypeScript + Remotion bundle + sync default `videoSrc` from the first video in `public/`):
   - `npm run validate`
6. **Verify** by rendering:
   - `npm run render:spec` — renders using `project/edit-spec.json` into the path in `output.file`.

If the user's request is "make captions feel like broadcast" or "emphasize this word," implement it by **changing JSX/CSS in Remotion**, not by guessing one-off JSON — unless the project already exposes a parameter you can add to the spec.

---

## Edit collection

Each composition is registered in `src/Root.tsx`. The `"composition"` field in `edit-spec.json` selects which one to render.

| `composition` value  | File                                    | Best for |
|----------------------|-----------------------------------------|----------|
| `VideoEdit`          | `src/VideoEditComposition.jsx`          | Single video with trims, effects, overlays, captions |
| `VideoEditVertical`  | same component, 1080×1920               | Shorts / Reels / TikTok |
| `SplitScreen`        | `src/programmatic/SplitScreen.jsx`      | Commentary + source footage, research paper explainers, news-style analysis |

**Adding a new composition:**
1. Create a component in `src/programmatic/MyEdit.jsx`
2. Register it in `src/Root.tsx` (add `<Composition id="MyEdit" ... />`)
3. Add a route to `scripts/render-from-edit-spec.mjs` so the spec can trigger it
4. Add an example spec at `project/edit-spec.my-edit.example.json`

---

## SplitScreen

Splits the frame top-to-bottom. The **top panel** can show a video clip, a
static image (research paper, chart, screenshot), or a styled text card with
eyebrow / title / subtitle. The **bottom panel** plays the main video and hosts
the captions.

### Spec shape

```json
{
  "composition": "SplitScreen",
  "assets": {
    "bottomVideo": "interview.mp4",
    "topMedia": {
      "type": "video",          // "video" | "image" | "text"
      "src": "broll.mp4",       // video or image only
      "label": "Source footage" // optional badge shown top-left
    }
  },
  "splitRatio": 0.5,            // fraction of height for the top panel (default 0.5)
  "gap": 4,                     // px between panels (default 4)
  "captionStyle": "broadcast",  // see caption presets below
  "captions": [...],
  "timing": { "fps": 30, "durationHintSec": 60 },
  "frame":   { "width": 1920, "height": 1080 },
  "output":  { "file": "out/split-screen.mp4" }
}
```

**`topMedia` types:**

| type    | Required fields         | Optional fields |
|---------|-------------------------|-----------------|
| `video` | `src`                   | `label`, `startFrom` (seconds) |
| `image` | `src`                   | `label` |
| `text`  | `content`               | `eyebrow`, `subtitle`, `label` |

Full runnable example: `project/edit-spec.split-screen.example.json`

---

## Caption presets

All compositions accept a `captionStyle` field (spec root) or `captionStyle` prop (Remotion component). Styles are defined in `src/programmatic/CaptionOverlay.jsx` and can be freely edited.

| `captionStyle` | Visual feel |
|----------------|-------------|
| `default`      | Dark pill with yellow-green left border, DM Sans — good for interviews |
| `broadcast`    | Full-width bottom bar, bold white text — cable-news / documentary |
| `documentary`  | Italic serif, minimal translucent bg — cinematic / essay |
| `social`       | Oversized, no background, heavy drop shadow — short-form / reels |
| `minimal`      | Small, ghost background, understated — nature / art / music |

**To add a new preset:** open `src/programmatic/CaptionOverlay.jsx`, add an entry to the `PRESETS` object, and reference it by name in the spec.

---

## Layers of "programmatic"

| Layer | What gets edited | Best for |
|--------|-------------------|----------|
| **Edit spec** (`project/edit-spec.json`) | `captions`, `edits`, `captionStyle`, `splitRatio`, `fps`, frame size | Transcript-aligned captions, rough structure, automation |
| **Composition code** (`src/VideoEditComposition.jsx`, `src/programmatic/`) | Layout, animation, typography, multi-layer graphics | Meeting a visual vision the spec cannot express |
| **Render / review** | `npm run studio`, `npm run render:spec`, or editor + `npm run server` | Proof that the repo state matches intent |

---

## Conventions for AI-authored changes

- Prefer **small, reversible diffs**: one logical change per edit (e.g. caption style OR new overlay component).
- After changing captions or trims, **run `npm run render:spec`** (or Studio) so the user sees the result.
- Keep asset paths **portable**: videos under `public/`, referenced as `"bottomVideo": "file.mp4"` in Remotion props.
- When designing for a content style (news, essay, social), **pick the matching caption preset** and note which one and why.

---

## End-to-end examples

### Single-video edit

```bash
cp project/edit-spec.example.json project/edit-spec.json
# Place public/my-video.mp4, set assets.video + captions/edits
npm run render:spec
```

### Split-screen

```bash
cp project/edit-spec.split-screen.example.json project/edit-spec.json
# Place public/interview.mp4 and public/broll.mp4 (or an image/paper screenshot)
# Edit captions array to match transcript timing
npm run render:spec
```

This closes the loop: **describe → AI updates spec/code → render proves it.**
