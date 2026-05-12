import type { FC, ComponentType } from "react";
import { Composition, CalculateMetadataFunction } from "remotion";
import { VideoEditComposition } from "./VideoEditComposition";
import { SplitScreenComposition } from "./programmatic/SplitScreen";
import studioDefaults from "./generated/studio-defaults.json";

// ─── Shared types ─────────────────────────────────────────────────────────────

type Caption = { start: number; end: number; text: string };

// ─── VideoEdit types ──────────────────────────────────────────────────────────

type EditBlock = {
  type: "trim" | "overlay" | "transition" | "effect";
  startTime: number;
  endTime: number;
  transition?: string;
  effect?: string;
  overlayText?: string;
  label: string;
};

export type VideoEditProps = {
  videoSrc: string;
  captions: Caption[];
  edits: EditBlock[];
  fps: number;
  captionStyle?: string;
  width?: number;
  height?: number;
  durationHintSec?: number;
};

const calculateVideoEditMetadata: CalculateMetadataFunction<VideoEditProps> = ({
  props,
  defaultProps,
}) => {
  const merged = { ...defaultProps, ...props };
  const fps = merged.fps ?? 30;
  const width = merged.width ?? 1920;
  const height = merged.height ?? 1080;

  let maxSec = merged.durationHintSec ?? 0;
  for (const e of merged.edits ?? []) {
    if (e.endTime > maxSec) maxSec = e.endTime;
  }
  for (const c of merged.captions ?? []) {
    if (c.end > maxSec) maxSec = c.end;
  }
  if (maxSec <= 0) maxSec = 30;

  return {
    fps,
    width,
    height,
    durationInFrames: Math.max(1, Math.ceil(maxSec * fps)),
  };
};

// ─── SplitScreen types ────────────────────────────────────────────────────────

type TopMedia =
  | { type: "video"; src: string; label?: string; startFrom?: number }
  | { type: "image"; src: string; label?: string }
  | { type: "text"; content: string; subtitle?: string; eyebrow?: string; label?: string };

export type SplitScreenProps = {
  bottomVideo: string;
  topMedia: TopMedia | null;
  captions: Caption[];
  fps: number;
  splitRatio?: number;
  gap?: number;
  captionStyle?: string;
  width?: number;
  height?: number;
  durationHintSec?: number;
};

const calculateSplitScreenMetadata: CalculateMetadataFunction<SplitScreenProps> = ({
  props,
  defaultProps,
}) => {
  const merged = { ...defaultProps, ...props };
  const fps = merged.fps ?? 30;
  const width = merged.width ?? 1920;
  const height = merged.height ?? 1080;

  let maxSec = merged.durationHintSec ?? 0;
  for (const c of merged.captions ?? []) {
    if (c.end > maxSec) maxSec = c.end;
  }
  if (maxSec <= 0) maxSec = 30;

  return {
    fps,
    width,
    height,
    durationInFrames: Math.max(1, Math.ceil(maxSec * fps)),
  };
};

// ─── Root ─────────────────────────────────────────────────────────────────────

export const RemotionRoot: FC = () => {
  const defaultVideoSrc =
    typeof studioDefaults.videoSrc === "string" ? studioDefaults.videoSrc : "";

  const videoEditDefaults: VideoEditProps = {
    videoSrc: defaultVideoSrc,
    captions: [],
    edits: [],
    fps: 30,
    captionStyle: "default",
  };

  const splitScreenDefaults: SplitScreenProps = {
    bottomVideo: defaultVideoSrc,
    topMedia: null,
    captions: [],
    fps: 30,
    splitRatio: 0.5,
    gap: 4,
    captionStyle: "default",
  };

  return (
    <>
      {/* ── Single-video edits (16:9) ── */}
      <Composition
        id="VideoEdit"
        component={VideoEditComposition as unknown as ComponentType<Record<string, unknown>>}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={videoEditDefaults as unknown as Record<string, unknown>}
        calculateMetadata={
          calculateVideoEditMetadata as unknown as CalculateMetadataFunction<Record<string, unknown>>
        }
      />

      {/* ── Single-video edits (9:16 vertical) ── */}
      <Composition
        id="VideoEditVertical"
        component={VideoEditComposition as unknown as ComponentType<Record<string, unknown>>}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          ...(videoEditDefaults as unknown as Record<string, unknown>),
          width: 1080,
          height: 1920,
        }}
        calculateMetadata={
          calculateVideoEditMetadata as unknown as CalculateMetadataFunction<Record<string, unknown>>
        }
      />

      {/* ── Split-screen (16:9) ── */}
      <Composition
        id="SplitScreen"
        component={SplitScreenComposition as unknown as ComponentType<Record<string, unknown>>}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={splitScreenDefaults as unknown as Record<string, unknown>}
        calculateMetadata={
          calculateSplitScreenMetadata as unknown as CalculateMetadataFunction<Record<string, unknown>>
        }
      />
    </>
  );
};
