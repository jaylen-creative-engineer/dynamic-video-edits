/**
 * SplitScreen composition
 *
 * Divides the frame into a top panel and a bottom panel separated by a thin gap.
 * The top panel can show a video clip, a static image (e.g. a research paper
 * screenshot, a chart), or a styled text card. The bottom panel plays the main
 * video and hosts the captions.
 *
 * Spec shape (project/edit-spec.json):
 * ─────────────────────────────────────
 * {
 *   "composition": "SplitScreen",
 *   "assets": {
 *     "bottomVideo": "interview.mp4",
 *     "topMedia": {
 *       "type": "video" | "image" | "text",
 *       "src": "broll.mp4",          // video or image only
 *       "label": "Source footage",   // optional badge shown top-left
 *       "content": "Title text",     // text type only
 *       "subtitle": "Sub text",      // text type only
 *       "eyebrow": "RESEARCH",       // text type only — small allcaps line above title
 *       "startFrom": 0               // video type only — seconds to offset playback
 *     }
 *   },
 *   "splitRatio": 0.5,      // fraction of height given to the top panel (default 0.5)
 *   "gap": 4,               // px gap between panels (default 4)
 *   "captionStyle": "broadcast",
 *   "captions": [...],
 *   "timing": { "fps": 30, "durationHintSec": 60 }
 * }
 */

import {
  AbsoluteFill,
  Video,
  Img,
  staticFile,
} from "remotion";
import { CaptionOverlay } from "./CaptionOverlay";
import { normalizePublicAssetPath } from "./normalizePublicAssetPath";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveAsset(src) {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  return staticFile(normalizePublicAssetPath(src));
}

// ─── Top-panel renderers ──────────────────────────────────────────────────────

function VideoPanel({ src, startFrom = 0 }) {
  const resolved = resolveAsset(src);
  if (!resolved) return <BlankPanel />;
  return (
    <Video
      src={resolved}
      startFrom={startFrom}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}

function ImagePanel({ src }) {
  const resolved = resolveAsset(src);
  if (!resolved) return <BlankPanel />;
  return (
    <Img
      src={resolved}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        background: "#0a0a0a",
      }}
    />
  );
}

function TextPanel({ content, subtitle, eyebrow }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0f0f0f",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 10%",
        boxSizing: "border-box",
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontSize: 22,
            color: "#E8FF47",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          {eyebrow}
        </div>
      )}
      {content && (
        <div
          style={{
            fontSize: 52,
            color: "#FFFFFF",
            fontFamily: "'Instrument Serif', 'Georgia', serif",
            textAlign: "center",
            lineHeight: 1.25,
            marginBottom: subtitle ? 24 : 0,
          }}
        >
          {content}
        </div>
      )}
      {subtitle && (
        <div
          style={{
            fontSize: 30,
            color: "rgba(255,255,255,0.58)",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 400,
            textAlign: "center",
            lineHeight: 1.45,
            maxWidth: "80%",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}

function BlankPanel() {
  return <div style={{ width: "100%", height: "100%", background: "#111" }} />;
}

function TopPanel({ topMedia, fps }) {
  if (!topMedia) return <BlankPanel />;
  const { type } = topMedia;
  if (type === "video") return <VideoPanel src={topMedia.src} startFrom={topMedia.startFrom ?? 0} />;
  if (type === "image") return <ImagePanel src={topMedia.src} />;
  if (type === "text") return <TextPanel content={topMedia.content} subtitle={topMedia.subtitle} eyebrow={topMedia.eyebrow} />;
  return <BlankPanel />;
}

// ─── Label badge ──────────────────────────────────────────────────────────────

function PanelLabel({ text }) {
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: 24,
        zIndex: 10,
        background: "rgba(0,0,0,0.72)",
        color: "#E8FF47",
        fontSize: 22,
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 600,
        padding: "6px 18px",
        borderRadius: 4,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
}

// ─── Composition ──────────────────────────────────────────────────────────────

/**
 * @param {{
 *   bottomVideo?: string,
 *   topMedia?: {type:string, src?:string, label?:string, content?:string, subtitle?:string, eyebrow?:string, startFrom?:number} | null,
 *   captions?: {start:number, end:number, text:string}[],
 *   fps?: number,
 *   splitRatio?: number,
 *   gap?: number,
 *   captionStyle?: string,
 * }} props
 */
export function SplitScreenComposition({
  bottomVideo = "",
  topMedia = null,
  captions = [],
  fps = 30,
  splitRatio = 0.5,
  gap = 4,
  captionStyle = "default",
}) {
  const resolvedBottom = resolveAsset(bottomVideo);

  const topPct = splitRatio * 100;
  const bottomPct = (1 - splitRatio) * 100;

  return (
    <AbsoluteFill style={{ background: "#000", display: "flex", flexDirection: "column" }}>

      {/* ── Top panel ── */}
      <div
        style={{
          width: "100%",
          height: `${topPct}%`,
          position: "relative",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <TopPanel topMedia={topMedia} fps={fps} />
        <PanelLabel text={topMedia?.label} />
      </div>

      {/* ── Divider gap ── */}
      {gap > 0 && (
        <div
          style={{
            width: "100%",
            height: gap,
            background: "#000",
            flexShrink: 0,
          }}
        />
      )}

      {/* ── Bottom panel (main video + captions) ── */}
      <div
        style={{
          width: "100%",
          flex: 1,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {resolvedBottom ? (
          <Video
            src={resolvedBottom}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <BlankPanel />
        )}

        {/* Captions are positioned inside the bottom panel */}
        <CaptionOverlay
          captions={captions}
          fps={fps}
          captionStyle={captionStyle}
          bottomOffset={32}
        />
      </div>

    </AbsoluteFill>
  );
}
