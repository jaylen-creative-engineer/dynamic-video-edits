import type { FC, ComponentType } from "react";
import { Composition, CalculateMetadataFunction } from "remotion";
import { VideoEditComposition } from "./VideoEditComposition";
import studioDefaults from "./generated/studio-defaults.json";

type Caption = { start: number; end: number; text: string };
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
  width?: number;
  height?: number;
  durationHintSec?: number;
};

const calculateMetadata: CalculateMetadataFunction<VideoEditProps> = ({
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

export const RemotionRoot: FC = () => {
  const videoEditDefaults = {
    videoSrc: typeof studioDefaults.videoSrc === "string" ? studioDefaults.videoSrc : "",
    captions: [],
    edits: [],
    fps: 30,
  };

  return (
    <>
      <Composition
        id="VideoEdit"
        component={VideoEditComposition as unknown as ComponentType<Record<string, unknown>>}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          ...videoEditDefaults,
        }}
        calculateMetadata={
          calculateMetadata as unknown as CalculateMetadataFunction<Record<string, unknown>>
        }
      />
      <Composition
        id="VideoEditVertical"
        component={VideoEditComposition as unknown as ComponentType<Record<string, unknown>>}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          ...videoEditDefaults,
          width: 1080,
          height: 1920,
        }}
        calculateMetadata={
          calculateMetadata as unknown as CalculateMetadataFunction<Record<string, unknown>>
        }
      />
    </>
  );
};
