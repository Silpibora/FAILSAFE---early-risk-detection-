import React, { useState } from "react";
import StudentCard from "./StudentCard";



/* ── Mini donut chart for overall risk % ─────────────────────────────── */
const DonutChart = ({ pct, color }) => {
  const r = 50;
  const circ = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;

  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      {/* bg ring */}
      <circle
        cx="60" cy="60" r={r}
        fill="none"
        stroke="var(--clr-surface-2)"
        strokeWidth="12"
      />
      {/* value arc */}
      <circle
        cx="60" cy="60" r={r}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)" }}
      />
    </svg>
  );
};

/* ── Stat card helper ────────────────────────────────────────────────── */
const StatCard = ({ icon, value, label, variant }) => (
  <div className={`stat-card card stat-${variant}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const FILTERS = ["All", "Critical", "High", "Moderate", "Low"];

const Result = ({ data, currentUser }) => {
  const ROLE_LABELS = { faculty: "Faculty", hod: "Head of Department", admin: "Admin" };
  const [activeFilter, setActiveFilter] = useState("All");

  if (!data) {
    return (
      <div className="card empty-state">
        <div className="empty-icon">🎓</div>
        <h3>No Data Yet</h3>
        <p>
          Upload a CSV file with student records above to generate risk
          predictions, SHAP explanations, and personalised interventions.
        </p>
      </div>
    );
  }

  const { summary, students, uploaded_by } = data;

  const filtered =
    activeFilter === "All"
      ? students
      : students.filter(
          (s) => s.intervention?.level === activeFilter
        );

  const riskPct = summary?.risk_percentage ?? 0;
  const donutColor =
    riskPct >= 60 ? "var(--clr-critical)" :
    riskPct >= 35 ? "var(--clr-high)"     :
    "var(--clr-low)";

  return (
    <div className="results-section">

      {/* ── Uploaded-by attribution bar ── */}
      {uploaded_by && (
        <div className="uploaded-by-bar">
          <span>📊</span>
          <span>
            Analysis by&nbsp;
            <strong>{uploaded_by.name}</strong>
            &nbsp;·&nbsp;{ROLE_LABELS[uploaded_by.role] || uploaded_by.role}
            {uploaded_by.department ? ` · ${uploaded_by.department}` : ""}
          </span>
        </div>
      )}

      {/* ── Summary Row ── */}
      <div className="summary-row">
        {/* Donut ring */}
        <div className="card risk-meter">
          <div className="risk-meter-title">Overall Risk</div>
          <div className="donut-wrap">
            <DonutChart pct={riskPct} color={donutColor} />
            <div className="donut-center">
              <div className="donut-pct" style={{ color: donutColor }}>
                {riskPct}%
              </div>
              <div className="donut-sub">at risk</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--clr-text-muted)", textAlign: "center" }}>
            {summary.high_risk} of {summary.total} students flagged
          </div>
        </div>

        {/* Stats grid */}
        <div className="stats-row" style={{ marginBottom: 0 }}>
          <StatCard
            icon="👥"
            value={summary.total}
            label="Total Students"
            variant="total"
          />
          <StatCard
            icon="🚨"
            value={summary.critical}
            label="Critical Risk"
            variant="critical"
          />
          <StatCard
            icon="⚠️"
            value={summary.high_risk}
            label="High Risk"
            variant="high"
          />
          <StatCard
            icon="✅"
            value={summary.low_risk}
            label="Low Risk"
            variant="safe"
          />
        </div>
      </div>

      {/* ── Student Cards ── */}
      <div className="results-header">
        <h2>Student Results — {filtered.length} shown</h2>
        <div className="filter-row">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-btn ${activeFilter === f ? "active" : ""}`}
              onClick={() => setActiveFilter(f)}
              id={`filter-${f.toLowerCase()}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            color: "var(--clr-text-muted)",
            fontSize: 14,
          }}
        >
          No students in <strong>{activeFilter}</strong> risk category.
        </div>
      ) : (
        <div className="student-grid">
          {filtered.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Result;
