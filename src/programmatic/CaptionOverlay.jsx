/**
 * Shared CaptionOverlay component with style presets.
 *
 * captionStyle values: "default" | "broadcast" | "documentary" | "social" | "minimal"
 *
 * Usage inside any composition:
 *   <CaptionOverlay captions={captions} fps={fps} captionStyle="broadcast" />
 *
 * For split-screen or other constrained layouts, pass `bottomOffset` (px from
 * the bottom of the nearest positioned ancestor) to move captions up/down.
 */

import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

// ─── Preset definitions ───────────────────────────────────────────────────────
// Each preset is a function (opacity, bottomOffset?) → style object for the
// caption container <div>. The component handles fade via `opacity`.

const PRESETS = {
  /**
   * default — dark pill with a yellow-green accent border. Good for
   * interview/talking-head content.
   */
  default: (opacity, bottomOffset) => ({
    position: "absolute",
    bottom: bottomOffset ?? 80,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(0,0,0,0.82)",
    padding: "14px 32px",
    borderRadius: 6,
    fontSize: 42,
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
    color: "#F0F0F0",
    textAlign: "center",
    maxWidth: "80%",
    borderLeft: "4px solid #E8FF47",
    opacity,
    letterSpacing: "-0.3px",
    lineHeight: 1.3,
  }),

  /**
   * broadcast — full-width bottom bar, heavy white text. Reads like cable news
   * or a documentary lower-third.
   */
  broadcast: (opacity, bottomOffset) => ({
    position: "absolute",
    bottom: bottomOffset ?? 0,
    left: 0,
    right: 0,
    background: "rgba(0,0,0,0.88)",
    padding: "20px 72px",
    fontSize: 44,
    fontFamily: "'Arial', 'Helvetica Neue', sans-serif",
    fontWeight: 700,
    color: "#FFFFFF",
    textAlign: "center",
    opacity,
    letterSpacing: "0.02em",
    lineHeight: 1.2,
  }),

  /**
   * documentary — italic serif, minimal translucent background. Feels like
   * a cinematic arthouse doc or long-form essay.
   */
  documentary: (opacity, bottomOffset) => ({
    position: "absolute",
    bottom: bottomOffset ?? 60,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(0,0,0,0.5)",
    padding: "12px 40px",
    borderRadius: 3,
    fontSize: 38,
    fontFamily: "'Georgia', 'Times New Roman', serif",
    fontStyle: "italic",
    fontWeight: 400,
    color: "#F5F5F0",
    textAlign: "center",
    maxWidth: "75%",
    opacity,
    letterSpacing: "0.01em",
    lineHeight: 1.45,
  }),

  /**
   * social — oversized bold text, no background, heavy drop shadow. Designed
   * for short-form vertical or square content where text must pop.
   */
  social: (opacity, bottomOffset) => ({
    position: "absolute",
    bottom: bottomOffset ?? 100,
    left: "50%",
    transform: "translateX(-50%)",
    padding: "0 40px",
    fontSize: 68,
    fontFamily: "'DM Sans', 'Arial Black', sans-serif",
    fontWeight: 900,
    color: "#FFFFFF",
    textAlign: "center",
    maxWidth: "90%",
    opacity,
    letterSpacing: "-0.5px",
    lineHeight: 1.15,
    textShadow:
      "0 4px 18px rgba(0,0,0,0.9), 0 1px 3px rgba(0,0,0,0.95), 0 0 40px rgba(0,0,0,0.6)",
  }),

  /**
   * minimal — small, understated, ghost background. Works for content where
   * visuals should stay dominant (nature, art, music).
   */
  minimal: (opacity, bottomOffset) => ({
    position: "absolute",
    bottom: bottomOffset ?? 48,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(0,0,0,0.38)",
    padding: "8px 28px",
    borderRadius: 4,
    fontSize: 32,
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 400,
    color: "rgba(255,255,255,0.88)",
    textAlign: "center",
    maxWidth: "70%",
    opacity,
    letterSpacing: "0.005em",
    lineHeight: 1.35,
  }),
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * @param {{ captions: {start:number,end:number,text:string}[], fps: number, captionStyle?: string, bottomOffset?: number }} props
 */
export function CaptionOverlay({
  captions = [],
  fps,
  captionStyle = "default",
  bottomOffset,
}) {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / fps;

  const active = captions.find(
    (c) => currentTimeSec >= c.start && currentTimeSec <= c.end
  );

  if (!active) return null;

  const startFrame = active.start * fps;
  const endFrame = active.end * fps;
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 6, endFrame - 6, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const preset = PRESETS[captionStyle] ?? PRESETS.default;
  const style = preset(opacity, bottomOffset);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={style}>{active.text}</div>
    </AbsoluteFill>
  );
}

export { PRESETS as CAPTION_PRESETS };
