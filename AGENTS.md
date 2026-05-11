# Programmatic video edits — agent & human workflow

This repo is built so **intent becomes files**, then **files become pixels**. The human (or product) supplies vision in words; the AI’s job is to **implement that vision in this repository**, not only to describe edits in chat.

## The loop

1. **Resources** live in the repo: put source video and static assets under `public/` (for example `public/interview.mp4`). Reference them by **filename only** in specs (for example `interview.mp4`) so Remotion `staticFile()` resolves correctly.
2. **Specification** lives in machine-editable JSON: prefer `project/edit-spec.json` (copy from `project/edit-spec.example.json`). Treat this as the contract between “what to do” and the render pipeline.
3. **Transcript-driven timing** can start from `project/transcript.srt` (or any SRT export). Convert to caption JSON with:
   - `node scripts/srt-to-captions.mjs --input project/transcript.srt --out project/captions.from-srt.json`
   - Merge the resulting `captions` array into `project/edit-spec.json` (or paste into the editor UI). Use transcript times for **cuts, caption windows, and labeled sections** the user asks for.
4. **Design without being a designer**: visual changes belong in **code** the AI can edit:
   - **Global look** (caption bar, typography, colors): edit `src/VideoEditComposition.jsx` — see `CaptionOverlay`, `OverlayBlock`, `EffectBlock`.
   - **New layers** (lower thirds, branded bugs, chapter titles): add components under `src/programmatic/` and compose them from `VideoEditComposition` so the AI has a stable place to write React.
5. **Validate the integration** (TypeScript + Remotion bundle + sync default `videoSrc` from the first video in `public/`):
   - `npm run validate`
6. **Verify** by rendering:
   - `npm run render:spec` — renders using `project/edit-spec.json` into `out/render.mp4` (override path with first CLI arg if needed).

If the user’s request is “make captions feel like broadcast” or “emphasize this word,” implement it by **changing JSX/CSS in Remotion**, not by guessing one-off JSON — unless the project already exposes a parameter you can add to the spec.

## Layers of “programmatic”

| Layer | What gets edited | Best for |
|--------|-------------------|----------|
| **Edit spec** (`project/edit-spec.json`) | `captions`, `edits` (trim, overlay, transition, effect), `fps`, `frame` size | Transcript-aligned captions, rough structure, automation |
| **Composition code** (`src/VideoEditComposition.jsx`, `src/programmatic/`) | Layout, animation, typography, multi-layer graphics | Meeting a visual vision the spec cannot express |
| **Render / review** | `npm run studio`, `npm run render:spec`, or editor + `npm run server` | Proof that the repo state matches intent |

## Conventions for AI-authored changes

- Prefer **small, reversible diffs**: one logical change per edit (e.g. caption style OR new overlay component).
- After changing captions or trims, **run `npm run render:spec`** (or Studio) so the user sees the result.
- Keep asset paths **portable**: videos under `public/`, referenced as `videoSrc: "file.mp4"` in Remotion props.

## End-to-end example (local, no editor)

```bash
cp project/edit-spec.example.json project/edit-spec.json
# Place public/my-video.mp4 and set assets.video + captions/edits in project/edit-spec.json
npm run render:spec
```

This closes the loop: **describe → AI updates spec/code → render proves it.**
