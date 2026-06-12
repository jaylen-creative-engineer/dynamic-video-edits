// Brief helpers: empty-brief factory, server API calls, and the
// brief → edit-spec conversion that hands off to the Remotion pipeline.

export function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export function slugify(name) {
  return (
    String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "untitled"
  );
}

export function emptyBrief(format = "short-form", durationTargetSec = 45) {
  const vertical = format !== "talking-head";
  return {
    concept: "",
    format,
    duration_target_sec: durationTargetSec,
    narrative_arc: { hook: "", beats: [], resolution: "" },
    shot_list: [],
    visual_language: { palette: ["#FFD60A", "#FF3B30", "#3E8BFF"], mood: "", movement: "" },
    wardrobe_direction: "",
    edit_rhythm: { pacing: "", transitions: [], music_direction: "" },
    remotion_hints: {
      composition: vertical ? "VideoEditVertical" : "VideoEdit",
      captionStyle: vertical ? "social" : "default",
      fps: 30,
      width: vertical ? 1080 : 1920,
      height: vertical ? 1920 : 1080,
    },
  };
}

export function emptyShot(index, beat = "") {
  return {
    id: `shot-${String(index).padStart(2, "0")}`,
    beat,
    description: "",
    shot_type: "talking-head",
    framing: "",
    est_duration_sec: 5,
    notes: "",
    status: "planned",
    asset: null,
  };
}

// ─── Server API ───────────────────────────────────────────────────────────────

export async function apiGenerateBrief(baseUrl, input) {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/brief/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Brief generation failed");
  return data;
}

export async function apiSaveBrief(baseUrl, id, brief) {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/briefs/${encodeURIComponent(id)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(brief),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not save brief");
  return data;
}

export async function apiWriteEditSpec(baseUrl, spec) {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/edit-spec`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(spec),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not write edit-spec");
  return data;
}

// ─── Brief → edit-spec ────────────────────────────────────────────────────────

// Seeds captions from the narrative arc (hook + beat summaries, timed by
// estimated beat durations) and lays the shot list out as sequential trim
// blocks, producing a spec the repo's render pipeline can run immediately.
export function briefToEditSpec(brief, videoName = "replace-me.mp4") {
  const hints = brief.remotion_hints || {};
  const fps = hints.fps || 30;
  const beats = brief.narrative_arc?.beats || [];
  const shots = brief.shot_list || [];

  const captions = [];
  let cursor = 0;
  if (brief.narrative_arc?.hook) {
    const hookEnd = Math.min(3.5, beats[0]?.est_duration_sec || 3.5);
    captions.push({ start: 0, end: hookEnd, text: brief.narrative_arc.hook });
    cursor = hookEnd;
  }
  for (const beat of beats) {
    if (!beat.summary) {
      cursor += beat.est_duration_sec || 0;
      continue;
    }
    const dur = Math.max(2, beat.est_duration_sec || 4);
    captions.push({
      start: Number(cursor.toFixed(1)),
      end: Number((cursor + dur).toFixed(1)),
      text: beat.summary,
    });
    cursor += dur;
  }

  const edits = [];
  let shotCursor = 0;
  for (const shot of shots) {
    const dur = Math.max(1, shot.est_duration_sec || 4);
    edits.push({
      type: "trim",
      startTime: Number(shotCursor.toFixed(1)),
      endTime: Number((shotCursor + dur).toFixed(1)),
      label: `${shot.id} · ${shot.description.slice(0, 48)}`,
    });
    shotCursor += dur;
  }
  const totalDur = Math.max(
    shotCursor,
    cursor,
    brief.duration_target_sec || 30
  );
  edits.push({
    type: "transition",
    startTime: Number(Math.max(0, totalDur - 1.5).toFixed(1)),
    endTime: Number(totalDur.toFixed(1)),
    transition: "fade",
    label: "Fade out",
  });

  return {
    version: 1,
    composition: hints.composition || "VideoEdit",
    assets: { video: videoName },
    timing: { fps, durationHintSec: Math.ceil(totalDur) },
    frame: { width: hints.width || 1920, height: hints.height || 1080 },
    captionStyle: hints.captionStyle || "default",
    captions,
    edits,
    output: { file: `out/${slugify(brief.concept).slice(0, 32) || "render"}.mp4` },
  };
}
