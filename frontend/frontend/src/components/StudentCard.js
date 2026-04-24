import React, { useState } from "react";

const LEVEL_MAP = {
  Critical: { cls: "critical", avatar: "avatar-critical", fill: "fill-critical" },
  High:     { cls: "high",     avatar: "avatar-high",     fill: "fill-high"     },
  Moderate: { cls: "moderate", avatar: "avatar-moderate", fill: "fill-moderate" },
  Low:      { cls: "low",      avatar: "avatar-low",      fill: "fill-low"      },
};

/**
 * Renders SHAP value bars for the top contributing features.
 */
const ShapBars = ({ explanation }) => {
  if (!explanation || Object.keys(explanation).length === 0) return null;

  // Sort by absolute SHAP value, take top 5
  const sorted = Object.entries(explanation)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 5);

  const maxAbs = Math.max(...sorted.map(([, v]) => Math.abs(v)), 0.001);

  const friendlyName = (key) =>
    key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="shap-section">
      <div className="shap-title">Why this prediction? (SHAP)</div>
      <div className="shap-bar-row">
        {sorted.map(([feat, val]) => {
          const pct = (Math.abs(val) / maxAbs) * 100;
          const isPos = val > 0;
          return (
            <div className="shap-item" key={feat}>
              <div className="shap-feat" title={friendlyName(feat)}>
                {friendlyName(feat)}
              </div>
              <div className="shap-track">
                <div
                  className={isPos ? "shap-fill-pos" : "shap-fill-neg"}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div
                className="shap-val"
                style={{ color: isPos ? "var(--clr-critical)" : "var(--clr-low)" }}
              >
                {val > 0 ? "+" : ""}
                {val.toFixed(2)}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: "10px", color: "var(--clr-text-faint)", marginTop: 6 }}>
        🔴 Increases risk &nbsp;·&nbsp; 🟢 Decreases risk
      </div>
    </div>
  );
};

/**
 * Single student card with risk bar, interventions, study plan, and SHAP.
 */
const StudentCard = ({ student }) => {
  const [expanded, setExpanded] = useState(false);
  const { intervention, explanation, probability, name, id } = student;
  const level = intervention?.level || "Low";
  const { cls, avatar, fill } = LEVEL_MAP[level] || LEVEL_MAP.Low;

  const initials = name
    ? name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : id?.slice(0, 2).toUpperCase() || "??";

  return (
    <div
      className="student-card card"
      onClick={() => setExpanded((p) => !p)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && setExpanded((p) => !p)}
      aria-expanded={expanded}
      id={`student-card-${id}`}
    >
      {/* Header */}
      <div className="student-card-header">
        <div className="student-meta">
          <div className={`student-avatar ${avatar}`}>{initials}</div>
          <div>
            <div className="student-name">{name}</div>
            <div className="student-id">ID: {id}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className={`badge badge-${cls}`}>{level}</span>
          <span
            style={{
              fontSize: 16,
              color: "var(--clr-text-muted)",
              transform: expanded ? "rotate(90deg)" : "none",
              transition: "transform 0.2s",
              display: "inline-block",
            }}
          >
            ›
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="student-card-body">
        {/* Risk bar */}
        <div className="risk-bar-wrap">
          <div className="risk-bar-label">
            <span>Failure Risk</span>
            <span>{probability}%</span>
          </div>
          <div className="risk-bar-track">
            <div
              className={`risk-bar-fill ${fill}`}
              style={{ width: `${probability}%` }}
            />
          </div>
        </div>

        {/* Counselling tag */}
        {intervention?.counselling && (
          <div className="counselling-tag">⚠️ Counselling Recommended</div>
        )}

        {/* Interventions */}
        {intervention?.actions?.length > 0 && (
          <ul className="interventions-list">
            {intervention.actions.map((action, idx) => (
              <li key={idx}>{action}</li>
            ))}
          </ul>
        )}

        {/* Study plan + SHAP — show when expanded */}
        {expanded && (
          <>
            {intervention?.study_plan && (
              <div className="study-plan-box">
                📚 <strong>Study Plan:</strong> {intervention.study_plan}
              </div>
            )}
            <ShapBars explanation={explanation} />
          </>
        )}

        {!expanded && (
          <div
            style={{
              fontSize: "11px",
              color: "var(--clr-text-faint)",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            Click to see study plan & AI explanation ›
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentCard;
