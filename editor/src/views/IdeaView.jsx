import { useState } from "react";
import { apiGenerateBrief, emptyBrief } from "../lib/brief.js";

const LOADING_LINES = [
  "Finding the hook…",
  "Breaking the idea into beats…",
  "Building the shot list…",
  "Setting the visual language…",
  "Tuning the edit rhythm…",
];

export default function IdeaView({ serverUrl, onBriefReady, showNotif }) {
  const [idea, setIdea] = useState("");
  const [research, setResearch] = useState("");
  const [notes, setNotes] = useState("");
  const [format, setFormat] = useState("short-form");
  const [duration, setDuration] = useState(45);
  const [generating, setGenerating] = useState(false);
  const [loadingLine, setLoadingLine] = useState(LOADING_LINES[0]);

  const generate = async () => {
    if (!idea.trim()) {
      showNotif("Describe your idea first", true);
      return;
    }
    setGenerating(true);
    let i = 0;
    const ticker = setInterval(() => {
      i = (i + 1) % LOADING_LINES.length;
      setLoadingLine(LOADING_LINES[i]);
    }, 2400);
    try {
      const { brief, source, warning } = await apiGenerateBrief(serverUrl, {
        idea,
        research,
        notes,
        format,
        durationTargetSec: Number(duration) || 45,
      });
      if (warning) showNotif(warning, true);
      onBriefReady(brief, source);
    } catch (e) {
      showNotif(e.message || "Generation failed — is the server running? (npm run server)", true);
    } finally {
      clearInterval(ticker);
      setGenerating(false);
    }
  };

  const startBlank = () => {
    onBriefReady(emptyBrief(format, Number(duration) || 45), "blank");
  };

  return (
    <div className="idea-wrap">
      <div className="idea-panel">
        <div className="idea-eyebrow">01 — The Idea</div>
        <h1 className="idea-title">
          What are we <em>making</em>?
        </h1>
        <p className="idea-sub">
          Describe the post — the claim, the story, the thing you can't stop thinking about.
          Paste any research below. You'll get back a full production brief: hook, beats,
          shot list, and a visual direction wired straight into the edit pipeline.
        </p>

        <textarea
          className="idea-input"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="e.g. Most people think focus is about discipline. New research says it's about your environment — and there are 3 changes that matter more than willpower…"
          autoFocus
        />

        <div className="section-label" style={{ margin: "22px 0 10px" }}>
          <span className="accent-b">Research</span> (optional — paste anything)
        </div>
        <textarea
          className="research-input"
          value={research}
          onChange={(e) => setResearch(e.target.value)}
          placeholder="Paste studies, stats, quotes, article excerpts, tweet threads… Specific numbers and findings get pulled into beats and on-screen inserts."
        />

        <div className="section-label" style={{ margin: "22px 0 10px" }}>
          <span className="accent-r">Direction</span> (optional)
        </div>
        <textarea
          className="research-input"
          style={{ minHeight: 64 }}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tone, references, things to avoid… e.g. 'high energy, no corporate voice, reference the MrBeast retention style'"
        />

        <div className="idea-controls">
          <div className="control-group">
            <div className="control-label">Format</div>
            <div className="format-toggle">
              <button
                className={`format-opt ${format === "short-form" ? "active" : ""}`}
                onClick={() => setFormat("short-form")}
              >
                Short-form 9:16
              </button>
              <button
                className={`format-opt ${format === "talking-head" ? "active" : ""}`}
                onClick={() => setFormat("talking-head")}
              >
                Talking head 16:9
              </button>
            </div>
          </div>
          <div className="control-group">
            <div className="control-label">Target length (sec)</div>
            <input
              className="duration-input"
              type="number"
              min="10"
              max="600"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
        </div>

        <div className="idea-footer">
          <button className="btn btn-primary btn-lg" onClick={generate} disabled={generating}>
            {generating ? "Directing…" : "Build the brief →"}
          </button>
          {generating ? (
            <div className="gen-status">
              <div className="spinner" />
              {loadingLine}
            </div>
          ) : (
            <button className="skip-link" onClick={startBlank}>
              skip — start from a blank brief
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
