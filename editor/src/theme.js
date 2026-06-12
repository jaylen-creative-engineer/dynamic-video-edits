// Dark SaaS-dashboard theme — Inter typography, violet primary accent,
// amber for live/attention states, soft neutral grays, generous radii.

export const COLORS = {
  dark: "#0B0B0E",
  surface: "#121216",
  surface2: "#1A1A20",
  surface3: "#222229",
  border: "#26262E",
  borderSoft: "#1F1F26",
  muted: "#8A8A95",
  subtle: "#B8B8C2",
  text: "#F4F4F6",
  violet: "#7C6CF5",
  violetSoft: "#9C8FF8",
  amber: "#E0A93E",
  green: "#46D483",
  red: "#F2555A",
  blue: "#5B9CFF",
};

const C = COLORS;

export const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: ${C.dark};
    color: ${C.text};
    font-family: 'Inter', -apple-system, sans-serif;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  :root {
    --dark: ${C.dark};
    --surface: ${C.surface};
    --surface2: ${C.surface2};
    --surface3: ${C.surface3};
    --border: ${C.border};
    --border-soft: ${C.borderSoft};
    --muted: ${C.muted};
    --subtle: ${C.subtle};
    --text: ${C.text};
    --violet: ${C.violet};
    --violet-soft: ${C.violetSoft};
    --amber: ${C.amber};
    --green: ${C.green};
    --red: ${C.red};
    --blue: ${C.blue};
  }

  .app { display: flex; flex-direction: column; min-height: 100vh; }

  /* ── Header / stage navigation ───────────────────────────────────────── */
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 28px;
    border-bottom: 1px solid var(--border-soft);
    background: var(--dark);
    position: sticky; top: 0; z-index: 100;
  }
  .logo {
    font-size: 15px; font-weight: 600; letter-spacing: -0.2px;
    color: var(--text);
  }
  .logo span { color: var(--violet); }
  .header-actions { display: flex; gap: 10px; align-items: center; }

  .stages { display: flex; gap: 2px; align-items: center; }
  .stage-tab {
    display: flex; align-items: center; gap: 8px;
    background: none; border: 1px solid transparent; border-radius: 8px;
    color: var(--muted); cursor: pointer;
    font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 500;
    padding: 7px 14px; transition: all 0.15s;
  }
  .stage-tab:not(:disabled):hover { color: var(--text); background: var(--surface2); }
  .stage-tab.active { color: var(--text); background: var(--surface2); border-color: var(--border); font-weight: 600; }
  .stage-tab:disabled { opacity: 0.35; cursor: default; }
  .stage-num {
    width: 18px; height: 18px; border-radius: 50%;
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 10px; font-weight: 600;
    background: var(--surface3); border: 1px solid var(--border); color: var(--muted);
  }
  .stage-tab.active .stage-num { background: var(--violet); border-color: var(--violet); color: #fff; }
  .stage-tab.done .stage-num { background: var(--violet); border-color: var(--violet); color: #fff; opacity: 0.75; }
  .stage-sep { color: var(--border); font-size: 12px; }

  /* ── Buttons ─────────────────────────────────────────────────────────── */
  .btn {
    padding: 8px 16px; border-radius: 8px; font-family: 'Inter', sans-serif;
    font-size: 13px; font-weight: 600; cursor: pointer; border: none;
    transition: all 0.15s; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn:disabled { opacity: 0.45; cursor: default; }
  .btn-primary { background: var(--violet); color: #fff; }
  .btn-primary:not(:disabled):hover { background: var(--violet-soft); }
  .btn-secondary { background: var(--surface3); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:not(:disabled):hover { background: #2A2A33; }
  .btn-red { background: var(--red); color: #fff; }
  .btn-red:not(:disabled):hover { background: #ff6f73; }
  .btn-ghost { background: none; border: 1px solid var(--border); color: var(--subtle); }
  .btn-ghost:not(:disabled):hover { border-color: #3A3A45; background: var(--surface2); color: var(--text); }
  .btn-sm { padding: 5px 11px; font-size: 12px; border-radius: 7px; }
  .btn-lg { padding: 12px 26px; font-size: 14px; border-radius: 10px; }
  .btn-add {
    width: 100%; padding: 9px; background: none; border: 1px dashed var(--border);
    border-radius: 8px; color: var(--muted); font-family: 'Inter', sans-serif;
    font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.15s; margin-top: 8px;
  }
  .btn-add:hover { border-color: var(--violet); color: var(--violet-soft); }

  /* ── Fields ──────────────────────────────────────────────────────────── */
  .field { margin-bottom: 12px; }
  .field-label { font-size: 12px; color: var(--muted); margin-bottom: 6px; font-weight: 500; }
  .field input, .field select, .field textarea {
    width: 100%; background: var(--surface2);
    border: 1px solid var(--border); border-radius: 8px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 13px;
    padding: 9px 12px; outline: none;
    transition: border-color 0.15s;
  }
  .field input:focus, .field select:focus, .field textarea:focus { border-color: var(--violet); }
  .field textarea { resize: vertical; min-height: 60px; line-height: 1.55; }
  .field select option { background: var(--surface2); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

  .section { margin-bottom: 24px; }
  .section-label {
    font-size: 11px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase;
    color: var(--muted); margin-bottom: 10px; display: flex; align-items: center; gap: 8px;
  }
  .section-label::after { content: ''; flex: 1; height: 1px; background: var(--border-soft); }
  .section-label .accent-y { color: var(--violet-soft); }
  .section-label .accent-r { color: var(--amber); }
  .section-label .accent-b { color: var(--violet-soft); }

  /* ── Idea view ───────────────────────────────────────────────────────── */
  .idea-wrap {
    flex: 1; display: flex; align-items: flex-start; justify-content: center;
    padding: 56px 24px 80px;
    background:
      radial-gradient(ellipse 55% 38% at 30% 0%, rgba(124,108,245,0.08), transparent),
      radial-gradient(ellipse 45% 30% at 80% 8%, rgba(124,108,245,0.04), transparent),
      var(--dark);
  }
  .idea-panel { width: 100%; max-width: 760px; }
  .idea-eyebrow {
    font-size: 12px; font-weight: 600; letter-spacing: 1.2px; text-transform: uppercase;
    color: var(--violet-soft); margin-bottom: 14px;
  }
  .idea-title {
    font-size: 34px; font-weight: 600; line-height: 1.15; letter-spacing: -0.8px; margin-bottom: 10px;
  }
  .idea-title em { font-style: normal; color: var(--violet-soft); }
  .idea-sub { font-size: 14px; color: var(--muted); margin-bottom: 36px; line-height: 1.65; max-width: 580px; }

  .idea-input {
    width: 100%; background: var(--surface);
    border: 1px solid var(--border); border-radius: 12px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 15px;
    line-height: 1.6; padding: 18px 20px; outline: none; resize: vertical;
    min-height: 140px; transition: border-color 0.15s;
  }
  .idea-input:focus { border-color: var(--violet); }
  .idea-input::placeholder { color: var(--muted); }
  .research-input {
    width: 100%; background: var(--surface);
    border: 1px solid var(--border); border-radius: 12px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 13px;
    line-height: 1.6; padding: 14px 18px; outline: none; resize: vertical;
    min-height: 110px; transition: border-color 0.15s;
  }
  .research-input:focus { border-color: var(--violet); }
  .research-input::placeholder { color: var(--muted); }

  .idea-controls { display: flex; gap: 24px; align-items: flex-end; flex-wrap: wrap; margin-top: 20px; }
  .control-group { display: flex; flex-direction: column; gap: 7px; }
  .control-label { font-size: 11px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; color: var(--muted); }
  .format-toggle { display: flex; border: 1px solid var(--border); border-radius: 9px; overflow: hidden; background: var(--surface); }
  .format-opt {
    background: none; border: none; color: var(--muted);
    font-family: 'Inter', sans-serif; font-size: 12.5px; font-weight: 500;
    padding: 9px 16px; cursor: pointer; transition: all 0.15s;
  }
  .format-opt.active { background: var(--violet); color: #fff; font-weight: 600; }
  .duration-input {
    width: 86px; background: var(--surface); border: 1px solid var(--border); border-radius: 9px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 13px;
    padding: 9px 12px; outline: none;
  }
  .duration-input:focus { border-color: var(--violet); }

  .idea-footer { display: flex; align-items: center; gap: 18px; margin-top: 32px; }
  .skip-link {
    background: none; border: none; color: var(--muted); cursor: pointer;
    font-family: 'Inter', sans-serif; font-size: 12.5px; text-decoration: underline;
    text-underline-offset: 3px;
  }
  .skip-link:hover { color: var(--text); }

  .gen-status { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--muted); }
  .spinner {
    width: 14px; height: 14px; border-radius: 50%;
    border: 2px solid var(--border); border-top-color: var(--violet);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Brief view ──────────────────────────────────────────────────────── */
  .brief-wrap { flex: 1; overflow-y: auto; padding: 36px 24px 100px; }
  .brief-panel { max-width: 920px; margin: 0 auto; }
  .brief-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 28px; }
  .brief-title { font-size: 26px; font-weight: 600; letter-spacing: -0.5px; }
  .brief-source {
    font-size: 11px; font-weight: 600; letter-spacing: 0.4px;
    padding: 4px 11px; border-radius: 999px; margin-top: 8px; display: inline-flex; align-items: center; gap: 6px;
    border: 1px solid transparent;
  }
  .brief-source::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
  .brief-source.claude { background: rgba(124,108,245,0.12); color: var(--violet-soft); border-color: rgba(124,108,245,0.3); }
  .brief-source.template { background: rgba(224,169,62,0.1); color: var(--amber); border-color: rgba(224,169,62,0.3); }

  .card {
    background: var(--surface); border: 1px solid var(--border-soft);
    border-radius: 12px; padding: 20px; margin-bottom: 14px;
  }
  .card-title {
    font-size: 14px; font-weight: 600; letter-spacing: -0.1px;
    color: var(--text); margin-bottom: 14px; display: flex; align-items: center; gap: 9px;
  }
  .card-title::before { content: ''; width: 8px; height: 8px; border-radius: 2.5px; }
  .card-hook .card-title::before { background: var(--violet); }
  .card-arc .card-title::before { background: var(--violet-soft); }
  .card-shots .card-title::before { background: var(--amber); }
  .card-visual .card-title::before { background: var(--violet); }
  .card-rhythm .card-title::before { background: var(--violet-soft); }
  .card-remotion .card-title::before { background: var(--amber); }
  .card-title span { font-size: 12px; color: var(--muted); font-weight: 500; }

  .hook-input {
    width: 100%; background: var(--surface2); border: 1px solid var(--border); border-radius: 10px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 17px; font-weight: 500; line-height: 1.45;
    padding: 16px 18px; outline: none; resize: vertical; min-height: 72px;
  }
  .hook-input:focus { border-color: var(--violet); }

  .beat-row {
    display: grid; grid-template-columns: 160px 1fr 80px 28px; gap: 10px; align-items: start;
    padding: 10px 0; border-bottom: 1px solid var(--border-soft);
  }
  .beat-row:last-child { border-bottom: none; }
  .beat-row input, .beat-row textarea {
    background: var(--surface2); border: 1px solid var(--border); border-radius: 7px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 12.5px;
    padding: 7px 10px; outline: none; width: 100%;
  }
  .beat-row input:focus, .beat-row textarea:focus { border-color: var(--violet); }
  .beat-row textarea { resize: vertical; min-height: 34px; line-height: 1.5; }

  .shot-grid { display: flex; flex-direction: column; gap: 10px; }
  .shot-card {
    background: var(--surface2); border: 1px solid var(--border); border-left: 3px solid var(--amber);
    border-radius: 10px; padding: 14px; position: relative;
  }
  .shot-card.status-captured { border-left-color: var(--violet); }
  .shot-card.status-placed { border-left-color: var(--green); }
  .shot-top { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
  .shot-id { font-size: 12px; font-weight: 600; color: var(--text); }
  .shot-type-badge {
    font-size: 10px; font-weight: 600; letter-spacing: 0.4px;
    padding: 3px 9px; border-radius: 999px;
    background: rgba(224,169,62,0.1); color: var(--amber); border: 1px solid rgba(224,169,62,0.25);
  }
  .shot-beat-badge {
    font-size: 10px; font-weight: 600; letter-spacing: 0.4px;
    padding: 3px 9px; border-radius: 999px;
    background: rgba(124,108,245,0.12); color: var(--violet-soft); border: 1px solid rgba(124,108,245,0.25);
  }
  .shot-status-select {
    margin-left: auto; background: var(--dark); border: 1px solid var(--border); border-radius: 7px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 11.5px; padding: 4px 8px; outline: none;
  }
  .shot-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .shot-fields .full { grid-column: 1 / 3; }
  .shot-fields input, .shot-fields textarea, .shot-fields select {
    background: var(--dark); border: 1px solid var(--border); border-radius: 7px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 12.5px;
    padding: 7px 10px; outline: none; width: 100%;
  }
  .shot-fields input:focus, .shot-fields textarea:focus, .shot-fields select:focus { border-color: var(--violet); }
  .shot-fields textarea { resize: vertical; min-height: 36px; line-height: 1.5; }
  .mini-label { font-size: 10.5px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }

  .palette-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .swatch-chip {
    display: flex; align-items: center; gap: 7px;
    background: var(--surface2); border: 1px solid var(--border); border-radius: 8px;
    padding: 5px 9px 5px 5px;
  }
  .swatch { width: 22px; height: 22px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.12); }
  .swatch-chip input {
    width: 72px; background: none; border: none; outline: none;
    color: var(--subtle); font-family: 'SF Mono', 'Menlo', monospace; font-size: 11px;
  }
  .swatch-remove { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 13px; }
  .swatch-remove:hover { color: var(--red); }

  .brief-actions {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--border-soft);
  }

  .remove-x {
    background: none; border: none; color: var(--muted); cursor: pointer; font-size: 14px;
    line-height: 1; padding: 2px; transition: color 0.15s;
  }
  .remove-x:hover { color: var(--red); }

  /* ── Edit view (workspace) ───────────────────────────────────────────── */
  .workspace {
    display: grid;
    grid-template-columns: 360px 1fr;
    grid-template-rows: 1fr auto;
    flex: 1;
    height: calc(100vh - 59px);
    overflow: hidden;
  }
  .sidebar {
    border-right: 1px solid var(--border-soft);
    background: var(--surface);
    display: flex; flex-direction: column;
    overflow: hidden;
    grid-row: 1 / 3;
  }
  .sidebar-tabs { display: flex; border-bottom: 1px solid var(--border-soft); }
  .sidebar-tab {
    flex: 1; padding: 13px 0;
    font-size: 12px; font-weight: 500; letter-spacing: 0.2px; text-transform: capitalize;
    background: none; border: none; color: var(--muted);
    cursor: pointer; transition: color 0.15s;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    font-family: 'Inter', sans-serif;
  }
  .sidebar-tab.active { color: var(--text); border-bottom-color: var(--violet); font-weight: 600; }
  .sidebar-content { flex: 1; overflow-y: auto; padding: 20px; }
  .sidebar-content::-webkit-scrollbar { width: 4px; }
  .sidebar-content::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  .upload-zone {
    border: 1px dashed var(--border);
    border-radius: 10px;
    padding: 32px 20px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    background: var(--surface2);
  }
  .upload-zone:hover, .upload-zone.dragging {
    border-color: var(--violet);
    background: rgba(124,108,245,0.05);
  }
  .upload-icon {
    width: 40px; height: 40px; margin: 0 auto 12px;
    background: rgba(124,108,245,0.12); border: 1px solid rgba(124,108,245,0.3); border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .upload-title { font-size: 13px; font-weight: 500; margin-bottom: 4px; }
  .upload-sub { font-size: 11.5px; color: var(--muted); }

  .caption-list, .edit-list { display: flex; flex-direction: column; gap: 8px; }
  .caption-entry, .edit-entry {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 9px; padding: 12px;
    position: relative;
  }
  .caption-entry:hover, .edit-entry:hover { border-color: #34343E; }
  .caption-time { display: flex; gap: 6px; margin-bottom: 8px; align-items: center; }
  .caption-time span { font-size: 10px; color: var(--muted); }
  .caption-time input {
    width: 60px; background: var(--dark);
    border: 1px solid var(--border); border-radius: 6px;
    color: var(--text); font-family: 'Inter', sans-serif; font-size: 11.5px;
    padding: 4px 7px; outline: none;
  }
  .caption-time input:focus { border-color: var(--violet); }
  .caption-text { width: 100%; background: var(--dark); border: 1px solid var(--border);
    border-radius: 6px; color: var(--text); font-family: 'Inter', sans-serif; font-size: 12.5px;
    padding: 7px 9px; outline: none; resize: none; min-height: 44px; line-height: 1.5;
  }
  .caption-text:focus { border-color: var(--violet); }
  .caption-remove {
    position: absolute; top: 8px; right: 8px;
    background: none; border: none; color: var(--muted); cursor: pointer; font-size: 14px;
    line-height: 1; padding: 2px;
    transition: color 0.15s;
  }
  .caption-remove:hover { color: var(--red); }
  .caption-index {
    font-size: 10px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase;
    color: var(--violet-soft); margin-bottom: 6px;
  }

  .edit-type-badge {
    display: inline-block; font-size: 10px; font-weight: 600; letter-spacing: 0.4px;
    text-transform: capitalize; padding: 3px 9px; border-radius: 999px; margin-bottom: 8px;
    border: 1px solid transparent;
  }
  .edit-type-trim { background: rgba(124,108,245,0.12); color: var(--violet-soft); border-color: rgba(124,108,245,0.25); }
  .edit-type-overlay { background: rgba(91,156,255,0.1); color: var(--blue); border-color: rgba(91,156,255,0.25); }
  .edit-type-transition { background: rgba(224,169,62,0.1); color: var(--amber); border-color: rgba(224,169,62,0.25); }
  .edit-type-effect { background: rgba(70,212,131,0.1); color: var(--green); border-color: rgba(70,212,131,0.25); }

  /* Shots tab inside the editor */
  .shot-mini {
    background: var(--surface2); border: 1px solid var(--border); border-left: 3px solid var(--amber);
    border-radius: 9px; padding: 12px; margin-bottom: 8px;
  }
  .shot-mini.status-captured { border-left-color: var(--violet); }
  .shot-mini.status-placed { border-left-color: var(--green); }
  .shot-mini-top { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; }
  .shot-mini-id { font-size: 12px; font-weight: 600; color: var(--text); }
  .shot-mini-status {
    font-size: 10px; font-weight: 600; letter-spacing: 0.4px; text-transform: capitalize;
    margin-left: auto; padding: 2px 9px; border-radius: 999px; border: 1px solid transparent;
    display: inline-flex; align-items: center; gap: 5px;
  }
  .shot-mini-status::before { content: ''; width: 4px; height: 4px; border-radius: 50%; background: currentColor; }
  .shot-mini-status.planned { background: rgba(224,169,62,0.1); color: var(--amber); border-color: rgba(224,169,62,0.25); }
  .shot-mini-status.captured { background: rgba(124,108,245,0.12); color: var(--violet-soft); border-color: rgba(124,108,245,0.25); }
  .shot-mini-status.placed { background: rgba(70,212,131,0.1); color: var(--green); border-color: rgba(70,212,131,0.25); }
  .shot-mini-desc { font-size: 12px; line-height: 1.55; color: var(--subtle); margin-bottom: 8px; }
  .shot-mini-actions { display: flex; gap: 6px; }

  /* Preview */
  .preview-area { display: flex; flex-direction: column; background: var(--dark); overflow: hidden; }
  .preview-toolbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 11px 20px; border-bottom: 1px solid var(--border-soft);
  }
  .preview-title { font-size: 12px; font-weight: 500; color: var(--muted); }
  .video-wrapper {
    flex: 1; display: flex; align-items: center; justify-content: center;
    background: #08080A; position: relative; overflow: hidden;
  }
  .video-placeholder { display: flex; flex-direction: column; align-items: center; gap: 16px; color: var(--muted); }
  .video-placeholder-icon {
    width: 64px; height: 64px;
    background: rgba(124,108,245,0.1); border: 1px solid rgba(124,108,245,0.25); border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 28px;
  }
  .video-placeholder-text { font-size: 13px; }
  video { max-width: 100%; max-height: 100%; border-radius: 6px; }
  .video-caption-overlay {
    position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%);
    background: rgba(10,10,14,0.88); padding: 10px 20px; border-radius: 8px;
    font-size: 15px; font-weight: 500; text-align: center; max-width: 80%;
    border: 1px solid rgba(124,108,245,0.3);
    font-family: 'Inter', sans-serif;
    pointer-events: none;
  }

  /* Timeline */
  .timeline {
    height: 180px; border-top: 1px solid var(--border-soft);
    background: var(--surface);
    display: flex; flex-direction: column;
    overflow: hidden;
  }
  .timeline-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 16px; border-bottom: 1px solid var(--border-soft);
    flex-shrink: 0;
  }
  .timeline-label { font-size: 11px; font-weight: 600; letter-spacing: 0.6px; text-transform: uppercase; color: var(--muted); }
  .timeline-tracks { flex: 1; overflow-x: auto; overflow-y: hidden; padding: 10px 16px; display: flex; flex-direction: column; gap: 6px; }
  .timeline-tracks::-webkit-scrollbar { height: 4px; }
  .timeline-tracks::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .track { display: flex; align-items: center; gap: 10px; }
  .track-label { font-size: 10px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; color: var(--muted); width: 64px; flex-shrink: 0; }
  .track-lane { flex: 1; height: 28px; background: var(--surface2); border: 1px solid var(--border-soft); border-radius: 6px; position: relative; min-width: 500px; }
  .track-block {
    position: absolute; top: 3px; height: 22px; border-radius: 5px;
    display: flex; align-items: center; padding: 0 8px;
    font-size: 10px; font-weight: 500; letter-spacing: 0.2px;
    white-space: nowrap; overflow: hidden;
    cursor: default;
  }
  .track-block-video { background: rgba(124,108,245,0.15); border: 1px solid rgba(124,108,245,0.4); color: var(--violet-soft); }
  .track-block-caption { background: rgba(91,156,255,0.12); border: 1px solid rgba(91,156,255,0.35); color: var(--blue); }
  .track-block-edit { background: rgba(224,169,62,0.1); border: 1px solid rgba(224,169,62,0.35); color: var(--amber); }
  .playhead { position: absolute; top: 0; bottom: 0; width: 1.5px; background: var(--violet); pointer-events: none; }
  .playhead::before {
    content: ''; position: absolute; top: -3px; left: 50%;
    transform: translateX(-50%);
    width: 0; height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid var(--violet);
  }

  /* Export panel + modal */
  .export-panel {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 9px; padding: 14px; margin-top: 12px;
  }
  .export-cmd {
    font-family: 'SF Mono', 'Menlo', monospace; font-size: 11.5px;
    color: var(--violet-soft); background: var(--dark);
    border: 1px solid var(--border); border-radius: 7px;
    padding: 10px 12px; word-break: break-all; line-height: 1.5;
  }
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(5,5,8,0.8);
    display: flex; align-items: center; justify-content: center;
    z-index: 200; padding: 24px;
    backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 14px; width: 100%; max-width: 700px;
    max-height: 80vh; display: flex; flex-direction: column;
  }
  .modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 20px; border-bottom: 1px solid var(--border-soft);
  }
  .modal-title { font-size: 16px; font-weight: 600; letter-spacing: -0.2px; }
  .modal-body { flex: 1; overflow-y: auto; padding: 20px; }
  .modal-body::-webkit-scrollbar { width: 4px; }
  .modal-body::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
  .json-block {
    font-family: 'SF Mono', 'Menlo', monospace; font-size: 11.5px; line-height: 1.7;
    color: var(--muted); background: var(--dark);
    border: 1px solid var(--border); border-radius: 9px;
    padding: 16px; overflow-x: auto; white-space: pre;
  }
  .json-block .key { color: var(--violet-soft); }
  .json-block .str { color: var(--amber); }
  .json-block .num { color: var(--green); }
  .modal-footer { padding: 16px 20px; border-top: 1px solid var(--border-soft); display: flex; justify-content: flex-end; gap: 8px; }

  /* Status + notifications */
  .status { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); }
  .dot.active { background: var(--green); box-shadow: 0 0 6px rgba(70,212,131,0.5); }
  .dot.warn { background: var(--amber); box-shadow: 0 0 6px rgba(224,169,62,0.5); }
  .notif {
    position: fixed; bottom: 24px; right: 24px;
    background: var(--surface2); border: 1px solid var(--border);
    border-left: 3px solid var(--violet);
    border-radius: 10px; padding: 12px 16px;
    font-size: 12.5px; z-index: 300;
    animation: slideIn 0.2s ease;
    max-width: 380px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  }
  .notif.error { border-left-color: var(--red); }
  @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

  .playback-controls { display: flex; align-items: center; gap: 8px; }
  .play-btn {
    width: 32px; height: 32px; border-radius: 50%;
    background: var(--violet); border: none; cursor: pointer; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; transition: transform 0.1s, background 0.15s;
  }
  .play-btn:hover { transform: scale(1.08); background: var(--violet-soft); }
  .time-display { font-size: 11.5px; color: var(--muted); font-family: 'SF Mono', 'Menlo', monospace; }
`;
