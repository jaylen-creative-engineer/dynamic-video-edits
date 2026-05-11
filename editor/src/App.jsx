import { useState, useRef, useCallback, useEffect } from "react";

const VOLT = "#E8FF47";
const DARK = "#0A0A0A";
const SURFACE = "#111111";
const SURFACE2 = "#1A1A1A";
const BORDER = "#222222";
const MUTED = "#555555";
const TEXT = "#F0F0F0";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: ${DARK};
    color: ${TEXT};
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
  }

  :root {
    --volt: ${VOLT};
    --dark: ${DARK};
    --surface: ${SURFACE};
    --surface2: ${SURFACE2};
    --border: ${BORDER};
    --muted: ${MUTED};
    --text: ${TEXT};
  }

  .app { display: flex; flex-direction: column; min-height: 100vh; }

  /* Header */
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 32px;
    border-bottom: 1px solid var(--border);
    background: var(--dark);
    position: sticky; top: 0; z-index: 100;
  }
  .logo {
    font-family: 'Instrument Serif', serif;
    font-size: 22px; letter-spacing: -0.5px;
    color: var(--text);
  }
  .logo span { color: var(--volt); }
  .header-actions { display: flex; gap: 10px; align-items: center; }
  .badge {
    font-size: 10px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase;
    background: var(--surface2); border: 1px solid var(--border);
    padding: 4px 10px; border-radius: 3px; color: var(--muted);
  }

  /* Layout */
  .workspace {
    display: grid;
    grid-template-columns: 340px 1fr;
    grid-template-rows: 1fr auto;
    flex: 1;
    height: calc(100vh - 61px);
    overflow: hidden;
  }

  /* Sidebar */
  .sidebar {
    border-right: 1px solid var(--border);
    background: var(--surface);
    display: flex; flex-direction: column;
    overflow: hidden;
    grid-row: 1 / 3;
  }
  .sidebar-tabs {
    display: flex;
    border-bottom: 1px solid var(--border);
  }
  .sidebar-tab {
    flex: 1; padding: 14px 0;
    font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
    background: none; border: none; color: var(--muted);
    cursor: pointer; transition: color 0.15s;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .sidebar-tab.active { color: var(--volt); border-bottom-color: var(--volt); }
  .sidebar-content { flex: 1; overflow-y: auto; padding: 20px; }
  .sidebar-content::-webkit-scrollbar { width: 4px; }
  .sidebar-content::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  /* Upload zone */
  .upload-zone {
    border: 1.5px dashed var(--border);
    border-radius: 6px;
    padding: 32px 20px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    background: var(--surface2);
  }
  .upload-zone:hover, .upload-zone.dragging {
    border-color: var(--volt);
    background: rgba(232,255,71,0.04);
  }
  .upload-icon {
    width: 40px; height: 40px; margin: 0 auto 12px;
    border: 1.5px solid var(--border); border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .upload-title { font-size: 13px; font-weight: 500; margin-bottom: 4px; }
  .upload-sub { font-size: 11px; color: var(--muted); }

  /* Section */
  .section { margin-bottom: 24px; }
  .section-label {
    font-size: 10px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase;
    color: var(--muted); margin-bottom: 10px; display: flex; align-items: center; gap: 8px;
  }
  .section-label::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  /* Field */
  .field { margin-bottom: 12px; }
  .field-label { font-size: 11px; color: var(--muted); margin-bottom: 5px; }
  .field input, .field select, .field textarea {
    width: 100%; background: var(--surface2);
    border: 1px solid var(--border); border-radius: 4px;
    color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 12px;
    padding: 8px 10px; outline: none;
    transition: border-color 0.15s;
  }
  .field input:focus, .field select:focus, .field textarea:focus {
    border-color: var(--volt);
  }
  .field textarea { resize: vertical; min-height: 60px; }
  .field select option { background: var(--surface2); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

  /* Caption entries */
  .caption-list { display: flex; flex-direction: column; gap: 8px; }
  .caption-entry {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 5px; padding: 12px;
    position: relative;
  }
  .caption-entry:hover { border-color: #333; }
  .caption-time { display: flex; gap: 6px; margin-bottom: 8px; align-items: center; }
  .caption-time span { font-size: 10px; color: var(--muted); }
  .caption-time input {
    width: 60px; background: var(--dark);
    border: 1px solid var(--border); border-radius: 3px;
    color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 11px;
    padding: 4px 6px; outline: none;
  }
  .caption-time input:focus { border-color: var(--volt); }
  .caption-text { width: 100%; background: var(--dark); border: 1px solid var(--border);
    border-radius: 3px; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 12px;
    padding: 6px 8px; outline: none; resize: none; min-height: 44px;
  }
  .caption-text:focus { border-color: var(--volt); }
  .caption-remove {
    position: absolute; top: 8px; right: 8px;
    background: none; border: none; color: var(--muted); cursor: pointer; font-size: 14px;
    line-height: 1; padding: 2px;
    transition: color 0.15s;
  }
  .caption-remove:hover { color: #ff5f5f; }
  .caption-index {
    font-size: 9px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
    color: var(--volt); margin-bottom: 6px;
  }

  /* Edits list */
  .edit-list { display: flex; flex-direction: column; gap: 8px; }
  .edit-entry {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 5px; padding: 12px; position: relative;
  }
  .edit-type-badge {
    display: inline-block; font-size: 9px; font-weight: 700; letter-spacing: 1px;
    text-transform: uppercase; padding: 2px 7px; border-radius: 2px; margin-bottom: 8px;
  }
  .edit-type-trim { background: rgba(232,255,71,0.12); color: var(--volt); }
  .edit-type-overlay { background: rgba(100,180,255,0.12); color: #64b4ff; }
  .edit-type-transition { background: rgba(255,100,200,0.12); color: #ff64c8; }
  .edit-type-effect { background: rgba(100,255,180,0.12); color: #64ffb4; }

  /* Preview area */
  .preview-area {
    display: flex; flex-direction: column;
    background: var(--dark);
    overflow: hidden;
  }
  .preview-toolbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 20px; border-bottom: 1px solid var(--border);
  }
  .preview-title { font-size: 11px; font-weight: 600; letter-spacing: 0.5px; color: var(--muted); }
  .video-wrapper {
    flex: 1; display: flex; align-items: center; justify-content: center;
    background: #050505; position: relative; overflow: hidden;
  }
  .video-placeholder {
    display: flex; flex-direction: column; align-items: center; gap: 16px;
    color: var(--muted);
  }
  .video-placeholder-icon {
    width: 64px; height: 64px; border: 1.5px solid var(--border);
    border-radius: 12px; display: flex; align-items: center; justify-content: center;
    font-size: 28px;
  }
  .video-placeholder-text { font-size: 13px; }
  video { max-width: 100%; max-height: 100%; border-radius: 4px; }
  .video-caption-overlay {
    position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%);
    background: rgba(0,0,0,0.85); padding: 10px 20px; border-radius: 4px;
    font-size: 16px; font-weight: 500; text-align: center; max-width: 80%;
    border: 1px solid rgba(232,255,71,0.2);
    font-family: 'DM Sans', sans-serif;
    pointer-events: none;
  }

  /* Timeline */
  .timeline {
    height: 160px; border-top: 1px solid var(--border);
    background: var(--surface);
    display: flex; flex-direction: column;
    overflow: hidden;
  }
  .timeline-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 16px; border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .timeline-label { font-size: 10px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
  .timeline-tracks { flex: 1; overflow-x: auto; overflow-y: hidden; padding: 10px 16px; display: flex; flex-direction: column; gap: 6px; }
  .timeline-tracks::-webkit-scrollbar { height: 4px; }
  .timeline-tracks::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .track { display: flex; align-items: center; gap: 10px; }
  .track-label { font-size: 9px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); width: 64px; flex-shrink: 0; }
  .track-lane { flex: 1; height: 28px; background: var(--surface2); border: 1px solid var(--border); border-radius: 3px; position: relative; min-width: 500px; }
  .track-block {
    position: absolute; top: 3px; height: 22px; border-radius: 2px;
    display: flex; align-items: center; padding: 0 8px;
    font-size: 9px; font-weight: 600; letter-spacing: 0.5px;
    white-space: nowrap; overflow: hidden;
    cursor: default;
  }
  .track-block-video { background: rgba(232,255,71,0.15); border: 1px solid rgba(232,255,71,0.3); color: var(--volt); }
  .track-block-caption { background: rgba(100,180,255,0.15); border: 1px solid rgba(100,180,255,0.3); color: #64b4ff; }
  .track-block-edit { background: rgba(255,100,200,0.15); border: 1px solid rgba(255,100,200,0.3); color: #ff64c8; }
  .playhead {
    position: absolute; top: 0; bottom: 0; width: 1.5px; background: var(--volt);
    pointer-events: none;
  }
  .playhead::before {
    content: ''; position: absolute; top: -3px; left: 50%;
    transform: translateX(-50%);
    width: 0; height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid var(--volt);
  }

  /* Buttons */
  .btn {
    padding: 8px 16px; border-radius: 4px; font-family: 'DM Sans', sans-serif;
    font-size: 12px; font-weight: 500; cursor: pointer; border: none;
    transition: all 0.15s; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn-volt { background: var(--volt); color: #000; }
  .btn-volt:hover { background: #d4e83e; }
  .btn-ghost {
    background: none; border: 1px solid var(--border); color: var(--text);
  }
  .btn-ghost:hover { border-color: #444; background: var(--surface2); }
  .btn-sm { padding: 5px 10px; font-size: 11px; }
  .btn-add {
    width: 100%; padding: 8px; background: none; border: 1.5px dashed var(--border);
    border-radius: 4px; color: var(--muted); font-family: 'DM Sans', sans-serif;
    font-size: 11px; cursor: pointer; transition: all 0.15s; margin-top: 8px;
  }
  .btn-add:hover { border-color: var(--volt); color: var(--volt); }

  /* Export panel */
  .export-panel {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 5px; padding: 14px;
    margin-top: 12px;
  }
  .export-cmd {
    font-family: 'Courier New', monospace; font-size: 11px;
    color: var(--volt); background: var(--dark);
    border: 1px solid var(--border); border-radius: 3px;
    padding: 10px 12px; word-break: break-all; line-height: 1.5;
  }

  /* Status dot */
  .status { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--muted); }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); }
  .dot.active { background: var(--volt); box-shadow: 0 0 6px var(--volt); }
  .dot.warn { background: #ffaa44; box-shadow: 0 0 6px #ffaa44; }

  /* Scroll fade */
  .fade-top { mask-image: linear-gradient(to bottom, transparent 0%, black 16px); }

  /* JSON output modal */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.85);
    display: flex; align-items: center; justify-content: center;
    z-index: 200; padding: 24px;
  }
  .modal {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 8px; width: 100%; max-width: 700px;
    max-height: 80vh; display: flex; flex-direction: column;
  }
  .modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 20px; border-bottom: 1px solid var(--border);
  }
  .modal-title { font-family: 'Instrument Serif', serif; font-size: 18px; }
  .modal-body { flex: 1; overflow-y: auto; padding: 20px; }
  .modal-body::-webkit-scrollbar { width: 4px; }
  .modal-body::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .json-block {
    font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.7;
    color: #aaa; background: var(--dark);
    border: 1px solid var(--border); border-radius: 4px;
    padding: 16px; overflow-x: auto; white-space: pre;
  }
  .json-block .key { color: #64b4ff; }
  .json-block .str { color: var(--volt); }
  .json-block .num { color: #ff64c8; }
  .modal-footer { padding: 16px 20px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 8px; }

  /* Notifications */
  .notif {
    position: fixed; bottom: 24px; right: 24px;
    background: var(--surface); border: 1px solid var(--border);
    border-left: 3px solid var(--volt);
    border-radius: 5px; padding: 12px 16px;
    font-size: 12px; z-index: 300;
    animation: slideIn 0.2s ease;
  }
  @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

  .playback-controls { display: flex; align-items: center; gap: 8px; }
  .play-btn {
    width: 32px; height: 32px; border-radius: 50%;
    background: var(--volt); border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; transition: transform 0.1s;
  }
  .play-btn:hover { transform: scale(1.08); }
  .time-display { font-size: 11px; color: var(--muted); font-family: monospace; }
  .vol-icon { font-size: 14px; cursor: pointer; color: var(--muted); }
`;

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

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

export default function App() {
  const [activeTab, setActiveTab] = useState("captions");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [captions, setCaptions] = useState([
    { id: generateId(), start: 0, end: 3.5, text: "Welcome to the edit." },
    { id: generateId(), start: 4, end: 8, text: "This caption was built programmatically." },
  ]);
  const [edits, setEdits] = useState([
    { id: generateId(), type: "trim", startTime: 0, endTime: 30, label: "Main clip" },
    { id: generateId(), type: "transition", startTime: 30, endTime: 31.5, transition: "fade", label: "Fade out" },
  ]);
  const [projectName, setProjectName] = useState("my-project");
  const [fps, setFps] = useState(30);
  const [resolution, setResolution] = useState("1920x1080");
  const [renderServerUrl, setRenderServerUrl] = useState("http://localhost:3001");
  const [showExport, setShowExport] = useState(false);
  const [notif, setNotif] = useState(null);
  const [activeCaption, setActiveCaption] = useState(null);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  const showNotif = (msg) => {
    setNotif(msg);
    setTimeout(() => setNotif(null), 2500);
  };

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

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      setCurrentTime(v.currentTime);
      // find active caption
      const cap = captions.find(c => v.currentTime >= c.start && v.currentTime <= c.end);
      setActiveCaption(cap || null);
    };
    const onEnd = () => setIsPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);
    return () => { v.removeEventListener("timeupdate", onTime); v.removeEventListener("ended", onEnd); };
  }, [captions]);

  const addCaption = () => {
    setCaptions(prev => [...prev, { id: generateId(), start: currentTime, end: currentTime + 3, text: "New caption" }]);
  };

  const updateCaption = (id, field, val) => {
    setCaptions(prev => prev.map(c => c.id === id ? { ...c, [field]: field === "text" ? val : parseFloat(val) || 0 } : c));
  };

  const removeCaption = (id) => setCaptions(prev => prev.filter(c => c.id !== id));

  const addEdit = () => {
    setEdits(prev => [...prev, { id: generateId(), type: "trim", startTime: 0, endTime: videoDuration || 10, label: "New edit" }]);
  };

  const updateEdit = (id, field, val) => {
    setEdits(prev => prev.map(e => e.id === id ? { ...e, [field]: ["startTime", "endTime"].includes(field) ? parseFloat(val) || 0 : val } : e));
  };

  const removeEdit = (id) => setEdits(prev => prev.filter(e => e.id !== id));

  const apiBase = () => renderServerUrl.replace(/\/$/, "");

  const buildConfig = (opts = {}) => {
    const { serverVideoName = null } = opts;
    const [w, h] = resolution.split("x").map(Number);
    const videoName =
      serverVideoName ?? (videoFile ? videoFile.name : null);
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
        composition: "VideoEdit",
        outputFile: `out/${projectName}.mp4`,
        codec: "h264",
      }
    };
  };

  const copyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(buildConfig(), null, 2));
    showNotif("Config copied to clipboard");
  };

  const handleRender = async () => {
    if (!videoFile) {
      showNotif("Upload a video first");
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
          showNotif(data.error || "Render error");
          es.close();
        }
      };
      es.onerror = () => {
        es.close();
      };
    } catch (e) {
      showNotif(e?.message || "Render failed");
    }
  };

  const duration = videoDuration || 30;
  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {/* Header */}
        <header className="header">
          <div className="logo">cut<span>.</span>remotion</div>
          <div className="header-actions">
            <div className="status">
              <div className={`dot ${videoFile ? "active" : "warn"}`} />
              {videoFile ? videoFile.name : "No video loaded"}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowExport(true)}>
              Export Config
            </button>
            <button className="btn btn-volt btn-sm" onClick={handleRender}>
              ▶ Render
            </button>
          </div>
        </header>

        <div className="workspace">
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-tabs">
              {["captions", "edits", "settings"].map(t => (
                <button key={t} className={`sidebar-tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            <div className="sidebar-content">
              {activeTab === "captions" && (
                <>
                  <div className="section">
                    <div className="section-label">Video Source</div>
                    <div
                      className={`upload-zone ${dragging ? "dragging" : ""}`}
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={e => { e.preventDefault(); setDragging(true); }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={handleDrop}
                    >
                      <div className="upload-icon">{videoFile ? "🎬" : "⬆"}</div>
                      <div className="upload-title">{videoFile ? videoFile.name : "Drop video here"}</div>
                      <div className="upload-sub">{videoFile ? `${videoDuration.toFixed(1)}s · ${(videoFile.size / 1e6).toFixed(1)} MB` : "MP4, MOV, WebM"}</div>
                    </div>
                    <input ref={fileInputRef} type="file" accept="video/*" style={{ display: "none" }}
                      onChange={e => { if (e.target.files[0]) loadVideo(e.target.files[0]); }} />
                  </div>

                  <div className="section">
                    <div className="section-label">Captions ({captions.length})</div>
                    <div className="caption-list">
                      {captions.map((cap, i) => (
                        <div key={cap.id} className="caption-entry">
                          <div className="caption-index">Caption {i + 1}</div>
                          <button className="caption-remove" onClick={() => removeCaption(cap.id)}>×</button>
                          <div className="caption-time">
                            <input type="number" value={cap.start} step="0.1" min="0"
                              onChange={e => updateCaption(cap.id, "start", e.target.value)} />
                            <span>→</span>
                            <input type="number" value={cap.end} step="0.1" min="0"
                              onChange={e => updateCaption(cap.id, "end", e.target.value)} />
                            <span style={{ fontSize: 9, marginLeft: "auto" }}>{(cap.end - cap.start).toFixed(1)}s</span>
                          </div>
                          <textarea className="caption-text" value={cap.text} rows={2}
                            onChange={e => updateCaption(cap.id, "text", e.target.value)} />
                        </div>
                      ))}
                    </div>
                    <button className="btn-add" onClick={addCaption}>+ Add Caption at {formatTime(currentTime)}</button>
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
                          <input value={edit.label} onChange={e => updateEdit(edit.id, "label", e.target.value)} />
                        </div>
                        <div className="row">
                          <div className="field">
                            <div className="field-label">Start (s)</div>
                            <input type="number" step="0.1" value={edit.startTime}
                              onChange={e => updateEdit(edit.id, "startTime", e.target.value)} />
                          </div>
                          <div className="field">
                            <div className="field-label">End (s)</div>
                            <input type="number" step="0.1" value={edit.endTime}
                              onChange={e => updateEdit(edit.id, "endTime", e.target.value)} />
                          </div>
                        </div>
                        <div className="field">
                          <div className="field-label">Type</div>
                          <select value={edit.type} onChange={e => updateEdit(edit.id, "type", e.target.value)}>
                            {EDIT_TYPES.map(t => <option key={t}>{t}</option>)}
                          </select>
                        </div>
                        {edit.type === "transition" && (
                          <div className="field">
                            <div className="field-label">Transition Style</div>
                            <select value={edit.transition || "fade"} onChange={e => updateEdit(edit.id, "transition", e.target.value)}>
                              {TRANSITION_OPTS.map(t => <option key={t}>{t}</option>)}
                            </select>
                          </div>
                        )}
                        {edit.type === "effect" && (
                          <div className="field">
                            <div className="field-label">Effect</div>
                            <select value={edit.effect || "none"} onChange={e => updateEdit(edit.id, "effect", e.target.value)}>
                              {EFFECT_OPTS.map(t => <option key={t}>{t}</option>)}
                            </select>
                          </div>
                        )}
                        {edit.type === "overlay" && (
                          <div className="field">
                            <div className="field-label">Overlay Text</div>
                            <input value={edit.overlayText || ""} placeholder="Text to overlay..."
                              onChange={e => updateEdit(edit.id, "overlayText", e.target.value)} />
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
                      <input value={projectName} onChange={e => setProjectName(e.target.value)} />
                    </div>
                    <div className="row">
                      <div className="field">
                        <div className="field-label">FPS</div>
                        <select value={fps} onChange={e => setFps(Number(e.target.value))}>
                          {[24, 25, 30, 60].map(f => <option key={f}>{f}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <div className="field-label">Resolution</div>
                        <select value={resolution} onChange={e => setResolution(e.target.value)}>
                          {["1920x1080", "1280x720", "1080x1920", "1080x1080"].map(r => <option key={r}>{r}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="section">
                    <div className="section-label">Render Server</div>
                    <div className="field">
                      <div className="field-label">API Endpoint</div>
                      <input
                        value={renderServerUrl}
                        onChange={(e) => setRenderServerUrl(e.target.value)}
                      />
                    </div>
                    <div className="export-panel">
                      <div className="section-label" style={{ marginBottom: 8 }}>Start server</div>
                      <div className="export-cmd">npm run server</div>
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
                <div className="time-display">{formatTime(currentTime)} / {formatTime(duration)}</div>
                <button className="play-btn" onClick={togglePlay}>{isPlaying ? "⏸" : "▶"}</button>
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
                  {activeCaption && (
                    <div className="video-caption-overlay">{activeCaption.text}</div>
                  )}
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
                {captions.length} caption{captions.length !== 1 ? "s" : ""} · {edits.length} edit{edits.length !== 1 ? "s" : ""}
              </div>
            </div>
            <div className="timeline-tracks">
              {/* Video track */}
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
              {/* Captions track */}
              <div className="track">
                <div className="track-label">Captions</div>
                <div className="track-lane">
                  <div className="playhead" style={{ left: `${playheadPct}%` }} />
                  {captions.map(cap => {
                    const left = (cap.start / duration) * 100;
                    const width = ((cap.end - cap.start) / duration) * 100;
                    return (
                      <div key={cap.id} className="track-block track-block-caption"
                        style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}
                        title={cap.text}>
                        {cap.text.slice(0, 18)}{cap.text.length > 18 ? "…" : ""}
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Edits track */}
              <div className="track">
                <div className="track-label">Edits</div>
                <div className="track-lane">
                  <div className="playhead" style={{ left: `${playheadPct}%` }} />
                  {edits.map(edit => {
                    const left = (edit.startTime / duration) * 100;
                    const width = ((edit.endTime - edit.startTime) / duration) * 100;
                    return (
                      <div key={edit.id} className="track-block track-block-edit"
                        style={{ left: `${Math.min(left, 98)}%`, width: `${Math.max(width, 2)}%` }}
                        title={edit.label}>
                        [{edit.type}] {edit.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExport && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowExport(false); }}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Remotion Config</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowExport(false)}>Close</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: MUTED, marginBottom: 12, lineHeight: 1.6 }}>
                This JSON is sent to your local render server at <code style={{ color: VOLT }}>POST /render</code>.
                The server passes it to your Remotion composition to produce the final video.
              </p>
              <div className="json-block"
                dangerouslySetInnerHTML={{ __html: syntaxHighlight(JSON.stringify(buildConfig(), null, 2)) }} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={copyConfig}>Copy JSON</button>
              <button className="btn btn-volt" onClick={() => {
                const blob = new Blob([JSON.stringify(buildConfig(), null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `${projectName}-config.json`;
                a.click();
                showNotif("Config downloaded");
              }}>
                Download .json
              </button>
            </div>
          </div>
        </div>
      )}

      {notif && <div className="notif">{notif}</div>}
    </>
  );
}
