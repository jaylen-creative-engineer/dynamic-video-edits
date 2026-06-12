import { useState } from "react";
import { apiSaveBrief, emptyShot, slugify } from "../lib/brief.js";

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
const STATUSES = ["planned", "captured", "placed"];

export default function BriefView({ brief, source, serverUrl, onBriefChange, onProceed, showNotif }) {
  const [saving, setSaving] = useState(false);

  const set = (patch) => onBriefChange({ ...brief, ...patch });
  const setArc = (patch) => set({ narrative_arc: { ...brief.narrative_arc, ...patch } });
  const setVisual = (patch) => set({ visual_language: { ...brief.visual_language, ...patch } });
  const setRhythm = (patch) => set({ edit_rhythm: { ...brief.edit_rhythm, ...patch } });
  const setHints = (patch) => set({ remotion_hints: { ...brief.remotion_hints, ...patch } });

  const updateBeat = (i, field, val) => {
    const beats = brief.narrative_arc.beats.map((b, idx) =>
      idx === i ? { ...b, [field]: field === "est_duration_sec" ? Number(val) || 0 : val } : b
    );
    setArc({ beats });
  };
  const addBeat = () =>
    setArc({ beats: [...brief.narrative_arc.beats, { label: "", summary: "", est_duration_sec: 6 }] });
  const removeBeat = (i) => setArc({ beats: brief.narrative_arc.beats.filter((_, idx) => idx !== i) });

  const updateShot = (i, field, val) => {
    const shot_list = brief.shot_list.map((s, idx) =>
      idx === i ? { ...s, [field]: field === "est_duration_sec" ? Number(val) || 0 : val } : s
    );
    set({ shot_list });
  };
  const addShot = () =>
    set({ shot_list: [...brief.shot_list, emptyShot(brief.shot_list.length + 1)] });
  const removeShot = (i) => set({ shot_list: brief.shot_list.filter((_, idx) => idx !== i) });

  const updateSwatch = (i, val) => {
    const palette = brief.visual_language.palette.map((c, idx) => (idx === i ? val : c));
    setVisual({ palette });
  };
  const addSwatch = () => setVisual({ palette: [...brief.visual_language.palette, "#FFFFFF"] });
  const removeSwatch = (i) =>
    setVisual({ palette: brief.visual_language.palette.filter((_, idx) => idx !== i) });

  const setComposition = (composition) => {
    const vertical = composition === "VideoEditVertical";
    setHints({
      composition,
      width: vertical ? 1080 : 1920,
      height: vertical ? 1920 : 1080,
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const id = slugify(brief.concept).slice(0, 40) || "untitled";
      await apiSaveBrief(serverUrl, id, brief);
      showNotif(`Saved to project/briefs/${id}.json`);
    } catch (e) {
      showNotif(e.message, true);
    } finally {
      setSaving(false);
    }
  };

  const totalBeatSec = brief.narrative_arc.beats.reduce(
    (a, b) => a + (b.est_duration_sec || 0),
    0
  );
  const totalShotSec = brief.shot_list.reduce((a, s) => a + (s.est_duration_sec || 0), 0);

  return (
    <div className="brief-wrap">
      <div className="brief-panel">
        <div className="brief-head">
          <div>
            <h1 className="brief-title">Production Brief</h1>
            {source && (
              <span className={`brief-source ${source === "claude" ? "claude" : "template"}`}>
                {source === "claude" ? "AI-directed" : source === "template" ? "template — no API key" : "blank start"}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save brief"}
            </button>
            <button className="btn btn-primary" onClick={onProceed}>
              Send to edit →
            </button>
          </div>
        </div>

        {/* Concept */}
        <div className="card card-hook">
          <div className="card-title">Concept</div>
          <div className="field" style={{ marginBottom: 0 }}>
            <textarea
              value={brief.concept}
              onChange={(e) => set({ concept: e.target.value })}
              placeholder="The core idea — what this video is and why it lands."
              style={{ minHeight: 64 }}
            />
          </div>
        </div>

        {/* Hook */}
        <div className="card card-hook">
          <div className="card-title">The Hook — first 3 seconds</div>
          <textarea
            className="hook-input"
            value={brief.narrative_arc.hook}
            onChange={(e) => setArc({ hook: e.target.value })}
            placeholder="The exact opening line. Written to stop the scroll."
          />
        </div>

        {/* Narrative arc */}
        <div className="card card-arc">
          <div className="card-title">
            Narrative beats
            <span style={{ marginLeft: "auto", letterSpacing: 0, textTransform: "none", fontWeight: 500 }}>
              {totalBeatSec}s of {brief.duration_target_sec}s target
            </span>
          </div>
          {brief.narrative_arc.beats.map((beat, i) => (
            <div className="beat-row" key={i}>
              <input
                value={beat.label}
                onChange={(e) => updateBeat(i, "label", e.target.value)}
                placeholder="Beat label"
              />
              <textarea
                value={beat.summary}
                onChange={(e) => updateBeat(i, "summary", e.target.value)}
                placeholder="What's said / shown"
                rows={1}
              />
              <input
                type="number"
                value={beat.est_duration_sec}
                onChange={(e) => updateBeat(i, "est_duration_sec", e.target.value)}
                title="Estimated seconds"
              />
              <button className="remove-x" onClick={() => removeBeat(i)}>×</button>
            </div>
          ))}
          <button className="btn-add" onClick={addBeat}>+ Add beat</button>
          <div className="field" style={{ marginTop: 14, marginBottom: 0 }}>
            <div className="field-label">Resolution / payoff</div>
            <textarea
              value={brief.narrative_arc.resolution}
              onChange={(e) => setArc({ resolution: e.target.value })}
              placeholder="How it closes — the payoff or CTA."
              style={{ minHeight: 48 }}
            />
          </div>
        </div>

        {/* Shot list */}
        <div className="card card-shots">
          <div className="card-title">
            Shot list ({brief.shot_list.length})
            <span style={{ marginLeft: "auto", letterSpacing: 0, textTransform: "none", fontWeight: 500 }}>
              {totalShotSec}s planned
            </span>
          </div>
          <div className="shot-grid">
            {brief.shot_list.map((shot, i) => (
              <div className={`shot-card status-${shot.status || "planned"}`} key={shot.id || i}>
                <div className="shot-top">
                  <span className="shot-id">{shot.id}</span>
                  <span className="shot-type-badge">{shot.shot_type}</span>
                  {shot.beat && <span className="shot-beat-badge">{shot.beat}</span>}
                  <select
                    className="shot-status-select"
                    value={shot.status || "planned"}
                    onChange={(e) => updateShot(i, "status", e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button className="remove-x" onClick={() => removeShot(i)}>×</button>
                </div>
                <div className="shot-fields">
                  <div className="full">
                    <div className="mini-label">Description</div>
                    <textarea
                      value={shot.description}
                      onChange={(e) => updateShot(i, "description", e.target.value)}
                      placeholder="What to capture — specific enough to shoot from."
                    />
                  </div>
                  <div>
                    <div className="mini-label">Type</div>
                    <select
                      value={shot.shot_type}
                      onChange={(e) => updateShot(i, "shot_type", e.target.value)}
                    >
                      {SHOT_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="mini-label">Beat</div>
                    <select
                      value={shot.beat}
                      onChange={(e) => updateShot(i, "beat", e.target.value)}
                    >
                      <option value="">—</option>
                      {brief.narrative_arc.beats.map((b) => (
                        <option key={b.label} value={b.label}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="mini-label">Framing</div>
                    <input
                      value={shot.framing}
                      onChange={(e) => updateShot(i, "framing", e.target.value)}
                      placeholder="MCU, eye level…"
                    />
                  </div>
                  <div>
                    <div className="mini-label">Est. duration (s)</div>
                    <input
                      type="number"
                      value={shot.est_duration_sec}
                      onChange={(e) => updateShot(i, "est_duration_sec", e.target.value)}
                    />
                  </div>
                  <div className="full">
                    <div className="mini-label">Direction notes</div>
                    <input
                      value={shot.notes}
                      onChange={(e) => updateShot(i, "notes", e.target.value)}
                      placeholder="Energy, delivery, props, location…"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="btn-add" onClick={addShot}>+ Add shot</button>
        </div>

        {/* Visual language */}
        <div className="card card-visual">
          <div className="card-title">Visual language</div>
          <div className="mini-label" style={{ marginBottom: 8 }}>Palette</div>
          <div className="palette-row" style={{ marginBottom: 14 }}>
            {brief.visual_language.palette.map((color, i) => (
              <div className="swatch-chip" key={i}>
                <div className="swatch" style={{ background: color }} />
                <input value={color} onChange={(e) => updateSwatch(i, e.target.value)} />
                <button className="swatch-remove" onClick={() => removeSwatch(i)}>×</button>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={addSwatch}>+ color</button>
          </div>
          <div className="row">
            <div className="field">
              <div className="field-label">Mood</div>
              <input
                value={brief.visual_language.mood}
                onChange={(e) => setVisual({ mood: e.target.value })}
              />
            </div>
            <div className="field">
              <div className="field-label">Movement</div>
              <input
                value={brief.visual_language.movement}
                onChange={(e) => setVisual({ movement: e.target.value })}
              />
            </div>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <div className="field-label">Wardrobe direction</div>
            <input
              value={brief.wardrobe_direction}
              onChange={(e) => set({ wardrobe_direction: e.target.value })}
            />
          </div>
        </div>

        {/* Edit rhythm */}
        <div className="card card-rhythm">
          <div className="card-title">Edit rhythm</div>
          <div className="row">
            <div className="field">
              <div className="field-label">Pacing</div>
              <input
                value={brief.edit_rhythm.pacing}
                onChange={(e) => setRhythm({ pacing: e.target.value })}
              />
            </div>
            <div className="field">
              <div className="field-label">Transitions (comma-separated)</div>
              <input
                value={(brief.edit_rhythm.transitions || []).join(", ")}
                onChange={(e) =>
                  setRhythm({
                    transitions: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                  })
                }
              />
            </div>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <div className="field-label">Music direction</div>
            <input
              value={brief.edit_rhythm.music_direction}
              onChange={(e) => setRhythm({ music_direction: e.target.value })}
            />
          </div>
        </div>

        {/* Remotion hints */}
        <div className="card card-remotion">
          <div className="card-title">Remotion handoff</div>
          <div className="row">
            <div className="field">
              <div className="field-label">Composition</div>
              <select
                value={brief.remotion_hints.composition}
                onChange={(e) => setComposition(e.target.value)}
              >
                {COMPOSITIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <div className="field-label">Caption style</div>
              <select
                value={brief.remotion_hints.captionStyle}
                onChange={(e) => setHints({ captionStyle: e.target.value })}
              >
                {CAPTION_STYLES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="status" style={{ marginTop: 4 }}>
            <div className="dot active" />
            {brief.remotion_hints.width}×{brief.remotion_hints.height} @ {brief.remotion_hints.fps}fps
          </div>
        </div>

        <div className="brief-actions">
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            "Send to edit" seeds the timeline with captions from your beats and one trim block per shot.
          </span>
          <button className="btn btn-primary btn-lg" onClick={onProceed}>
            Send to edit →
          </button>
        </div>
      </div>
    </div>
  );
}
