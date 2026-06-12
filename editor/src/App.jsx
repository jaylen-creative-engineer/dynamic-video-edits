import { useEffect, useState } from "react";
import { GLOBAL_CSS } from "./theme.js";
import { briefToEditSpec } from "./lib/brief.js";
import IdeaView from "./views/IdeaView.jsx";
import BriefView from "./views/BriefView.jsx";
import EditView from "./views/EditView.jsx";

const STAGES = [
  { key: "idea", label: "Idea" },
  { key: "brief", label: "Brief" },
  { key: "edit", label: "Edit" },
];

const STORAGE_KEY = "cut-remotion-session-v1";

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = loadSession();
  const [stage, setStage] = useState(saved.stage || "idea");
  const [brief, setBrief] = useState(saved.brief || null);
  const [briefSource, setBriefSource] = useState(saved.briefSource || null);
  const [editSpec, setEditSpec] = useState(saved.editSpec || null);
  const [serverUrl, setServerUrl] = useState(saved.serverUrl || "http://localhost:3001");
  const [notif, setNotif] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ stage, brief, briefSource, editSpec, serverUrl })
    );
  }, [stage, brief, briefSource, editSpec, serverUrl]);

  const showNotif = (msg, isError = false) => {
    setNotif({ msg, isError });
    setTimeout(() => setNotif(null), 3200);
  };

  const handleBriefReady = (newBrief, source) => {
    setBrief(newBrief);
    setBriefSource(source);
    setEditSpec(null);
    setStage("brief");
    if (source === "claude") showNotif("Brief generated — review and tighten it");
  };

  const handleProceedToEdit = () => {
    setEditSpec(briefToEditSpec(brief));
    setStage("edit");
    showNotif("Timeline seeded from the brief");
  };

  const stageEnabled = (key) => {
    if (key === "idea") return true;
    if (key === "brief") return Boolean(brief);
    if (key === "edit") return Boolean(brief) || stage === "edit";
    return false;
  };

  const stageDone = (key) => {
    if (key === "idea") return Boolean(brief);
    if (key === "brief") return Boolean(editSpec);
    return false;
  };

  const startOver = () => {
    setBrief(null);
    setBriefSource(null);
    setEditSpec(null);
    setStage("idea");
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="app">
        <header className="header">
          <div className="logo">
            cut<span>.</span>remotion
          </div>

          <nav className="stages">
            {STAGES.map((s, i) => (
              <span key={s.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {i > 0 && <span className="stage-sep">→</span>}
                <button
                  className={`stage-tab ${stage === s.key ? "active" : ""} ${stageDone(s.key) ? "done" : ""}`}
                  disabled={!stageEnabled(s.key)}
                  onClick={() => setStage(s.key)}
                >
                  <span className="stage-num">{i + 1}</span>
                  {s.label}
                </button>
              </span>
            ))}
          </nav>

          <div className="header-actions">
            <input
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              title="Render server URL"
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: 4,
                color: "var(--muted)",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 11,
                padding: "6px 10px",
                width: 170,
                outline: "none",
              }}
            />
            {brief && (
              <button className="btn btn-ghost btn-sm" onClick={startOver}>
                New idea
              </button>
            )}
          </div>
        </header>

        {stage === "idea" && (
          <IdeaView serverUrl={serverUrl} onBriefReady={handleBriefReady} showNotif={showNotif} />
        )}
        {stage === "brief" && brief && (
          <BriefView
            brief={brief}
            source={briefSource}
            serverUrl={serverUrl}
            onBriefChange={setBrief}
            onProceed={handleProceedToEdit}
            showNotif={showNotif}
          />
        )}
        {stage === "edit" && (
          <EditView
            key={editSpec ? "seeded" : "blank"}
            brief={brief}
            onBriefChange={setBrief}
            initialSpec={editSpec}
            serverUrl={serverUrl}
            showNotif={showNotif}
          />
        )}
      </div>

      {notif && <div className={`notif ${notif.isError ? "error" : ""}`}>{notif.msg}</div>}
    </>
  );
}
