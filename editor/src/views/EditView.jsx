import { useState, useRef, useCallback, useEffect } from "react";
import { generateId, apiWriteEditSpec, slugify } from "../lib/brief.js";

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = (secs % 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

function syntaxHighlight(json) {
  return json
    .replace(/("[\w]+")\s*:/g, '<span class="key">$1</span>:')
    .replace(/:\s*(".*?")/g, ': <span class="str">$1</span>')
    .replace(/:\s*(\d+\.?\d*)/g, ': <span class="num">$1</span>');
}

const EDIT_TYPES = ["trim", "overlay", "transition", "effect"];
const TRANSITION_OPTS = ["fade", "cut", "wipe", "zoom", "dissolve"];
const EFFECT_OPTS = ["none", "blur", "grayscale", "vignette", "brightness"];

export default function EditView({ brief, onBriefChange, initialSpec, serverUrl, showNotif }) {
  const hasBrief = Boolean(brief);
  const [activeTab, setActiveTab] = useState(hasBrief ? "shots" : "captions");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [captions, setCaptions] = useState(() =>
    initialSpec?.captions?.length
      ? initialSpec.captions.map((c) => ({ id: generateId(), ...c }))
      : [
          { id: generateId(), start: 0, end: 3.5, text: "Welcome to the edit." },
          { id: generateId(), start: 4, end: 8, text: "This caption was built programmatically." },
        ]
  );
  const [edits, setEdits] = useState(() =>
    initialSpec?.edits?.length
      ? initialSpec.edits.map((e) => ({ id: generateId(), ...e }))
      : [
          { id: generateId(), type: "trim", startTime: 0, endTime: 30, label: "Main clip" },
          { id: generateId(), type: "transition", startTime: 30, endTime: 31.5, transition: "fade", label: "Fade out" },
        ]
  );
  const [projectName, setProjectName] = useState(
    initialSpec ? slugify(brief?.concept).slice(0, 32) || "my-project" : "my-project"
  );
  const [fps, setFps] = useState(initialSpec?.timing?.fps || 30);
  const [resolution, setResolution] = useState(
    initialSpec?.frame ? `${initialSpec.frame.width}x${initialSpec.frame.height}` : "1920x1080"
  );
  const [showExport, setShowExport] = useState(false);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("video/")) loadVideo(file);
  }, []);

  const loadVideo = (file) => {
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
  };

  const handleVideoLoaded = () => {
    if (videoRef.current) setVideoDuration(videoRef.current.duration);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) videoRef.current.pause();
    else videoRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const [activeCaption, setActiveCaption] = useState(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      setCurrentTime(v.currentTime);
      const cap = captions.find((c) => v.currentTime >= c.start && v.currentTime <= c.end);
      setActiveCaption(cap || null);
    };
    const onEnd = () => setIsPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnd);
    };
  }, [captions, videoUrl]);

  const addCaption = () => {
    setCaptions((prev) => [
      ...prev,
      { id: generateId(), start: currentTime, end: currentTime + 3, text: "New caption" },
    ]);
  };

  const updateCaption = (id, field, val) => {
    setCaptions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: field === "text" ? val : parseFloat(val) || 0 } : c))
    );
  };

  const removeCaption = (id) => setCaptions((prev) => prev.filter((c) => c.id !== id));

  const addEdit = () => {
    setEdits((prev) => [
      ...prev,
      { id: generateId(), type: "trim", startTime: 0, endTime: videoDuration || 10, label: "New edit" },
    ]);
  };

  const updateEdit = (id, field, val) => {
    setEdits((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, [field]: ["startTime", "endTime"].includes(field) ? parseFloat(val) || 0 : val } : e
      )
    );
  };

  const removeEdit = (id) => setEdits((prev) => prev.filter((e) => e.id !== id));

  // ── Shots (from the brief) ────────────────────────────────────────────────
  const updateShotStatus = (shotId, status, asset) => {
    if (!brief || !onBriefChange) return;
    onBriefChange({
      ...brief,
      shot_list: brief.shot_list.map((s) =>
        s.id === shotId ? { ...s, status, ...(asset !== undefined ? { asset } : {}) } : s
      ),
    });
  };

  const placeShot = (shot) => {
    const start = currentTime;
    const dur = Math.max(1, shot.est_duration_sec || 4);
    setEdits((prev) => [
      ...prev,
      {
        id: generateId(),
        type: "trim",
        startTime: Number(start.toFixed(1)),
        endTime: Number((start + dur).toFixed(1)),
        label: `${shot.id} · ${shot.description.slice(0, 40)}`,
      },
    ]);
    updateShotStatus(shot.id, "placed");
    showNotif(`${shot.id} placed at ${formatTime(start)}`);
  };

  const markCaptured = (shot) => {
    updateShotStatus(shot.id, shot.status === "captured" ? "planned" : "captured", videoFile?.name ?? shot.asset);
  };

  const apiBase = () => serverUrl.replace(/\/$/, "");

  // Render-server config (POST /render)
  const buildConfig = (opts = {}) => {
    const { serverVideoName = null } = opts;
    const [w, h] = resolution.split("x").map(Number);
    const videoName = serverVideoName ?? (videoFile ? videoFile.name : null);
    return {
      project: projectName,
      fps,
      width: w,
      height: h,
      durationInFrames: Math.ceil((videoDuration || 30) * fps),
      video: videoName ? { name: videoName, durationSec: videoDuration } : null,
      captions: captions.map(({ id, ...c }) => c),
      edits: edits.map(({ id, ...e }) => e),
      remotion: {
        composition: brief?.remotion_hints?.composition || "VideoEdit",
        outputFile: `out/${projectName}.mp4`,
        codec: "h264",
      },
    };
  };

  // Repo edit-spec (project/edit-spec.json → npm run render:spec)
  const buildEditSpec = () => {
    const [w, h] = resolution.split("x").map(Number);
    const maxSec = Math.max(
      videoDuration || 0,
      ...edits.map((e) => e.endTime || 0),
      ...captions.map((c) => c.end || 0),
      30
    );
    return {
      version: 1,
      composition: brief?.remotion_hints?.composition || "VideoEdit",
      assets: { video: videoFile ? videoFile.name : "replace-me.mp4" },
      timing: { fps, durationHintSec: Math.ceil(maxSec) },
      frame: { width: w, height: h },
      captionStyle: brief?.remotion_hints?.captionStyle || "default",
      captions: captions.map(({ id, ...c }) => c),
      edits: edits.map(({ id, ...e }) => e),
      output: { file: `out/${projectName}.mp4` },
    };
  };

  const saveEditSpec = async () => {
    try {
      const { path } = await apiWriteEditSpec(serverUrl, buildEditSpec());
      showNotif(`Wrote ${path} — run: npm run render:spec`);
    } catch (e) {
      showNotif(e.message, true);
    }
  };

  const copyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(buildEditSpec(), null, 2));
    showNotif("Edit spec copied to clipboard");
  };

  const handleRender = async () => {
    if (!videoFile) {
      showNotif("Upload a video first", true);
      return;
    }
    const base = apiBase();
    try {
      showNotif("Uploading video…");
      const fd = new FormData();
      fd.append("video", videoFile);
      const up = await fetch(`${base}/upload`, { method: "POST", body: fd });
      const uploaded = await up.json();
      if (!up.ok) throw new Error(uploaded.error || "Upload failed");

      const cfg = buildConfig({ serverVideoName: uploaded.filename });
      const rr = await fetch(`${base}/render`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      const queued = await rr.json();
      if (!rr.ok) throw new Error(queued.error || "Could not queue render");

      showNotif("Rendering…");
      const es = new EventSource(`${base}/render/progress/${queued.jobId}`);
      es.onmessage = (ev) => {
        let data;
        try {
          data = JSON.parse(ev.data);
        } catch {
          return;
        }
        if (data.status === "done" && data.outputUrl) {
          showNotif(`Done: ${data.outputUrl}`);
          es.close();
        }
        if (data.status === "error") {
          showNotif(data.error || "Render error", true);
          es.close();
        }
      };
      es.onerror = () => {
        es.close();
      };
    } catch (e) {
      showNotif(e?.message || "Render failed", true);
    }
  };

  const duration = videoDuration || 30;
  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const tabs = hasBrief ? ["shots", "captions", "edits", "settings"] : ["captions", "edits", "settings"];
  const shots = brief?.shot_list || [];
  const capturedCount = shots.filter((s) => s.status !== "planned").length;

  return (
    <>
      <div className="workspace">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-tabs">
            {tabs.map((t) => (
              <button
                key={t}
                className={`sidebar-tab ${activeTab === t ? "active" : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="sidebar-content">
            {activeTab === "shots" && hasBrief && (
              <>
                <div className="section">
                  <div className="section-label">
                    <span className="accent-r">Shot tracker</span>
                  </div>
                  <div className="status" style={{ marginBottom: 12 }}>
                    <div className={`dot ${capturedCount === shots.length && shots.length > 0 ? "active" : "warn"}`} />
                    {capturedCount}/{shots.length} shots captured or placed
                  </div>
                  {shots.map((shot) => (
                    <div className={`shot-mini status-${shot.status || "planned"}`} key={shot.id}>
                      <div className="shot-mini-top">
                        <span className="shot-mini-id">{shot.id}</span>
                        <span style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>
                          {shot.shot_type}
                        </span>
                        <span className={`shot-mini-status ${shot.status || "planned"}`}>
                          {shot.status || "planned"}
                        </span>
                      </div>
                      <div className="shot-mini-desc">{shot.description}</div>
                      {shot.asset && (
                        <div style={{ fontSize: 10, color: "var(--blue)", marginBottom: 8 }}>
                          ◉ {shot.asset}
                        </div>
                      )}
                      <div className="shot-mini-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => markCaptured(shot)}>
                          {shot.status === "planned" ? "Mark captured" : "Un-capture"}
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => placeShot(shot)}
                          title="Add a trim block at the playhead with this shot's duration"
                        >
                          Place at {formatTime(currentTime)}
                        </button>
                      </div>
                    </div>
                  ))}
                  {shots.length === 0 && (
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      No shots in the brief yet — add them in the Brief stage.
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === "captions" && (
              <>
                <div className="section">
                  <div className="section-label">Video Source</div>
                  <div
                    className={`upload-zone ${dragging ? "dragging" : ""}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                  >
                    <div className="upload-icon">{videoFile ? "🎬" : "⬆"}</div>
                    <div className="upload-title">{videoFile ? videoFile.name : "Drop video here"}</div>
                    <div className="upload-sub">
                      {videoFile
                        ? `${videoDuration.toFixed(1)}s · ${(videoFile.size / 1e6).toFixed(1)} MB`
                        : "MP4, MOV, WebM"}
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      if (e.target.files[0]) loadVideo(e.target.files[0]);
                    }}
                  />
                </div>

                <div className="section">
                  <div className="section-label">Captions ({captions.length})</div>
                  <div className="caption-list">
                    {captions.map((cap, i) => (
                      <div key={cap.id} className="caption-entry">
                        <div className="caption-index">Caption {i + 1}</div>
                        <button className="caption-remove" onClick={() => removeCaption(cap.id)}>×</button>
                        <div className="caption-time">
                          <input
                            type="number"
                            value={cap.start}
                            step="0.1"
                            min="0"
                            onChange={(e) => updateCaption(cap.id, "start", e.target.value)}
                          />
                          <span>→</span>
                          <input
                            type="number"
                            value={cap.end}
                            step="0.1"
                            min="0"
                            onChange={(e) => updateCaption(cap.id, "end", e.target.value)}
                          />
                          <span style={{ fontSize: 9, marginLeft: "auto" }}>
                            {(cap.end - cap.start).toFixed(1)}s
                          </span>
                        </div>
                        <textarea
                          className="caption-text"
                          value={cap.text}
                          rows={2}
                          onChange={(e) => updateCaption(cap.id, "text", e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                  <button className="btn-add" onClick={addCaption}>
                    + Add Caption at {formatTime(currentTime)}
                  </button>
                </div>
              </>
            )}

            {activeTab === "edits" && (
              <div className="section">
                <div className="section-label">Edit Blocks ({edits.length})</div>
                <div className="edit-list">
                  {edits.map((edit) => (
                    <div key={edit.id} className="edit-entry">
                      <button className="caption-remove" onClick={() => removeEdit(edit.id)}>×</button>
                      <div className={`edit-type-badge edit-type-${edit.type}`}>{edit.type}</div>
                      <div className="field">
                        <div className="field-label">Label</div>
                        <input value={edit.label} onChange={(e) => updateEdit(edit.id, "label", e.target.value)} />
                      </div>
                      <div className="row">
                        <div className="field">
                          <div className="field-label">Start (s)</div>
                          <input
                            type="number"
                            step="0.1"
                            value={edit.startTime}
                            onChange={(e) => updateEdit(edit.id, "startTime", e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <div className="field-label">End (s)</div>
                          <input
                            type="number"
                            step="0.1"
                            value={edit.endTime}
                            onChange={(e) => updateEdit(edit.id, "endTime", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="field">
                        <div className="field-label">Type</div>
                        <select value={edit.type} onChange={(e) => updateEdit(edit.id, "type", e.target.value)}>
                          {EDIT_TYPES.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      {edit.type === "transition" && (
                        <div className="field">
                          <div className="field-label">Transition Style</div>
                          <select
                            value={edit.transition || "fade"}
                            onChange={(e) => updateEdit(edit.id, "transition", e.target.value)}
                          >
                            {TRANSITION_OPTS.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {edit.type === "effect" && (
                        <div className="field">
                          <div className="field-label">Effect</div>
                          <select
                            value={edit.effect || "none"}
                            onChange={(e) => updateEdit(edit.id, "effect", e.target.value)}
                          >
                            {EFFECT_OPTS.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {edit.type === "overlay" && (
                        <div className="field">
                          <div className="field-label">Overlay Text</div>
                          <input
                            value={edit.overlayText || ""}
                            placeholder="Text to overlay..."
                            onChange={(e) => updateEdit(edit.id, "overlayText", e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button className="btn-add" onClick={addEdit}>+ Add Edit Block</button>
              </div>
            )}

            {activeTab === "settings" && (
              <>
                <div className="section">
                  <div className="section-label">Project</div>
                  <div className="field">
                    <div className="field-label">Project Name</div>
                    <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
                  </div>
                  <div className="row">
                    <div className="field">
                      <div className="field-label">FPS</div>
                      <select value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                        {[24, 25, 30, 60].map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <div className="field-label">Resolution</div>
                      <select value={resolution} onChange={(e) => setResolution(e.target.value)}>
                        {["1920x1080", "1280x720", "1080x1920", "1080x1080"].map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="section">
                  <div className="section-label">Render Server</div>
                  <div className="export-panel">
                    <div className="section-label" style={{ marginBottom: 8 }}>Start server</div>
                    <div className="export-cmd">npm run server</div>
                  </div>
                  <div className="export-panel">
                    <div className="section-label" style={{ marginBottom: 8 }}>Render from spec</div>
                    <div className="export-cmd">npm run render:spec</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Preview */}
        <div className="preview-area">
          <div className="preview-toolbar">
            <div className="preview-title">Preview</div>
            <div className="playback-controls">
              <div className="status" style={{ marginRight: 8 }}>
                <div className={`dot ${videoFile ? "active" : "warn"}`} />
                {videoFile ? videoFile.name : "No video loaded"}
              </div>
              <div className="time-display">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
              <button className="play-btn" onClick={togglePlay}>{isPlaying ? "⏸" : "▶"}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowExport(true)}>
                Export
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleRender}>
                ▶ Render
              </button>
            </div>
          </div>
          <div className="video-wrapper">
            {videoUrl ? (
              <>
                <video
                  ref={videoRef}
                  src={videoUrl}
                  onLoadedMetadata={handleVideoLoaded}
                  style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 4 }}
                />
                {activeCaption && <div className="video-caption-overlay">{activeCaption.text}</div>}
              </>
            ) : (
              <div className="video-placeholder">
                <div className="video-placeholder-icon">🎬</div>
                <div className="video-placeholder-text">Upload a video to preview</div>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="timeline" style={{ gridColumn: "2 / 3" }}>
          <div className="timeline-header">
            <div className="timeline-label">Timeline</div>
            <div className="status">
              <div className="dot active" />
              {captions.length} caption{captions.length !== 1 ? "s" : ""} · {edits.length} edit
              {edits.length !== 1 ? "s" : ""}
              {hasBrief ? ` · ${capturedCount}/${shots.length} shots` : ""}
            </div>
          </div>
          <div className="timeline-tracks">
            <div className="track">
              <div className="track-label">Video</div>
              <div className="track-lane">
                <div className="playhead" style={{ left: `${playheadPct}%` }} />
                {videoFile && (
                  <div className="track-block track-block-video" style={{ left: "1%", width: "98%" }}>
                    {videoFile.name}
                  </div>
                )}
              </div>
            </div>
            <div className="track">
              <div className="track-label">Captions</div>
              <div className="track-lane">
                <div className="playhead" style={{ left: `${playheadPct}%` }} />
                {captions.map((cap) => {
                  const left = (cap.start / duration) * 100;
                  const width = ((cap.end - cap.start) / duration) * 100;
                  return (
                    <div
                      key={cap.id}
                      className="track-block track-block-caption"
                      style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}
                      title={cap.text}
                    >
                      {cap.text.slice(0, 18)}
                      {cap.text.length > 18 ? "…" : ""}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="track">
              <div className="track-label">Edits</div>
              <div className="track-lane">
                <div className="playhead" style={{ left: `${playheadPct}%` }} />
                {edits.map((edit) => {
                  const left = (edit.startTime / duration) * 100;
                  const width = ((edit.endTime - edit.startTime) / duration) * 100;
                  return (
                    <div
                      key={edit.id}
                      className="track-block track-block-edit"
                      style={{ left: `${Math.min(left, 98)}%`, width: `${Math.max(width, 2)}%` }}
                      title={edit.label}
                    >
                      [{edit.type}] {edit.label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExport && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowExport(false);
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Edit Spec</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowExport(false)}>Close</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12, lineHeight: 1.6 }}>
                This is the repo's <code style={{ color: "var(--yellow)" }}>project/edit-spec.json</code> format.
                Write it to the project and render with{" "}
                <code style={{ color: "var(--yellow)" }}>npm run render:spec</code>, or use the ▶ Render button
                for the local render server.
              </p>
              <div
                className="json-block"
                dangerouslySetInnerHTML={{
                  __html: syntaxHighlight(JSON.stringify(buildEditSpec(), null, 2)),
                }}
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={copyConfig}>Copy JSON</button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(buildEditSpec(), null, 2)], {
                    type: "application/json",
                  });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = `edit-spec.json`;
                  a.click();
                  showNotif("Spec downloaded");
                }}
              >
                Download
              </button>
              <button className="btn btn-primary" onClick={saveEditSpec}>
                Write project/edit-spec.json
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
