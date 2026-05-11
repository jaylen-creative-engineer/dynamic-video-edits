/**
 * Remotion Composition: VideoEdit
 * 
 * Install deps:
 *   npm install remotion @remotion/player
 * 
 * Usage:
 *   npx remotion render src/index.ts VideoEdit out/video.mp4 --props='{"configPath":"./config.json"}'
 */

import {
  AbsoluteFill,
  Video,
  useCurrentFrame,
  interpolate,
  Sequence,
  staticFile,
} from "remotion";

function resolveVideoSrc(videoSrc) {
  if (!videoSrc) {
    return "";
  }
  if (
    typeof videoSrc === "string" &&
    (videoSrc.startsWith("http://") || videoSrc.startsWith("https://"))
  ) {
    return videoSrc;
  }
  return staticFile(videoSrc);
}

// ─── Types ───────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} Caption
 * @property {number} start - Start time in seconds
 * @property {number} end   - End time in seconds
 * @property {string} text  - Caption text
 */

/**
 * @typedef {Object} EditBlock
 * @property {"trim"|"overlay"|"transition"|"effect"} type
 * @property {number} startTime
 * @property {number} endTime
 * @property {string} [transition]
 * @property {string} [effect]
 * @property {string} [overlayText]
 * @property {string} label
 */

/**
 * @typedef {Object} VideoEditProps
 * @property {string} videoSrc        - Path to source video (via staticFile)
 * @property {Caption[]} captions
 * @property {EditBlock[]} edits
 * @property {number} fps
 */

// ─── Caption Component ────────────────────────────────────────────────────────

function CaptionOverlay({ captions, fps }) {
  const frame = useCurrentFrame();
  const currentTimeSec = frame / fps;

  const active = captions.find(
    (c) => currentTimeSec >= c.start && currentTimeSec <= c.end
  );

  if (!active) return null;

  // Fade in/out within the caption window
  const startFrame = active.start * fps;
  const endFrame = active.end * fps;
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 6, endFrame - 6, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          bottom: 80,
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
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
}

// ─── Transition Component ─────────────────────────────────────────────────────

function TransitionBlock({ edit, fps }) {
  const frame = useCurrentFrame();
  const startFrame = edit.startTime * fps;
  const endFrame = edit.endTime * fps;

  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let style = {};
  if (edit.transition === "fade") {
    const opacity = interpolate(progress, [0, 0.5, 1], [0, 1, 0]);
    style = {
      position: "absolute",
      inset: 0,
      background: "#000",
      opacity,
      pointerEvents: "none",
    };
  }
  if (edit.transition === "wipe") {
    style = {
      position: "absolute",
      inset: 0,
      background: "#000",
      clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)`,
      pointerEvents: "none",
    };
  }
  if (edit.transition === "zoom") {
    const scale = interpolate(progress, [0, 0.5, 1], [1, 1.3, 1]);
    return (
      <AbsoluteFill style={{ transform: `scale(${scale})` }} />
    );
  }

  return <div style={style} />;
}

// ─── Effect Component ─────────────────────────────────────────────────────────

function EffectBlock({ edit, fps }) {
  const frame = useCurrentFrame();
  const startFrame = edit.startTime * fps;
  const endFrame = edit.endTime * fps;

  if (frame < startFrame || frame > endFrame) return null;

  const filterMap = {
    blur: "blur(8px)",
    grayscale: "grayscale(100%)",
    vignette: "none",
    brightness: "brightness(1.4)",
  };

  const filter = filterMap[edit.effect] || "none";

  return (
    <AbsoluteFill
      style={{
        backdropFilter: filter,
        WebkitBackdropFilter: filter,
        pointerEvents: "none",
        ...(edit.effect === "vignette" && {
          background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.7) 100%)",
        }),
      }}
    />
  );
}

// ─── Overlay Text Component ───────────────────────────────────────────────────

function OverlayBlock({ edit, fps }) {
  const frame = useCurrentFrame();
  const startFrame = edit.startTime * fps;
  const endFrame = edit.endTime * fps;

  if (frame < startFrame || frame > endFrame || !edit.overlayText) return null;

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 8, endFrame - 8, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateY = interpolate(frame, [startFrame, startFrame + 12], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontFamily: "'Instrument Serif', serif",
          color: "#E8FF47",
          opacity,
          transform: `translateY(${translateY}px)`,
          textAlign: "center",
          padding: "0 80px",
          lineHeight: 1.2,
        }}
      >
        {edit.overlayText}
      </div>
    </AbsoluteFill>
  );
}

// ─── Main Composition ─────────────────────────────────────────────────────────

export const VideoEditComposition = ({ videoSrc, captions = [], edits = [], fps = 30 }) => {
  const trimEdits = edits.filter((e) => e.type === "trim");
  const overlayEdits = edits.filter((e) => e.type === "overlay");
  const transitionEdits = edits.filter((e) => e.type === "transition");
  const effectEdits = edits.filter((e) => e.type === "effect");
  const resolvedSrc = resolveVideoSrc(videoSrc);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Base video — skip <Video> when src is empty (avoids "No src passed" during composition discovery). */}
      {resolvedSrc ? (
        trimEdits.length > 0 ? (
          trimEdits.map((edit, i) => (
            <Sequence
              key={i}
              from={Math.round(edit.startTime * fps)}
              durationInFrames={Math.round((edit.endTime - edit.startTime) * fps)}
            >
              <Video
                src={resolvedSrc}
                startFrom={Math.round(edit.startTime * fps)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Sequence>
          ))
        ) : (
          <Video
            src={resolvedSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )
      ) : null}

      {/* Effects */}
      {effectEdits.map((edit, i) => (
        <EffectBlock key={i} edit={edit} fps={fps} />
      ))}

      {/* Transitions */}
      {transitionEdits.map((edit, i) => (
        <TransitionBlock key={i} edit={edit} fps={fps} />
      ))}

      {/* Overlay text blocks */}
      {overlayEdits.map((edit, i) => (
        <OverlayBlock key={i} edit={edit} fps={fps} />
      ))}

      {/* Captions */}
      <CaptionOverlay captions={captions} fps={fps} />
    </AbsoluteFill>
  );
};

// ─── Register with Remotion ───────────────────────────────────────────────────
// In your src/index.ts:
//
// import { registerRoot } from "remotion";
// import { RemotionRoot } from "./Root";
// registerRoot(RemotionRoot);
//
// In your src/Root.tsx:
//
// import { Composition } from "remotion";
// import { VideoEditComposition } from "./VideoEditComposition";
//
// export const RemotionRoot = () => (
//   <>
//     <Composition
//       id="VideoEdit"
//       component={VideoEditComposition}
//       durationInFrames={900}  // overridden by config
//       fps={30}
//       width={1920}
//       height={1080}
//       defaultProps={{
//         videoSrc: "video.mp4",
//         captions: [],
//         edits: [],
//         fps: 30,
//       }}
//     />
//   </>
// );
