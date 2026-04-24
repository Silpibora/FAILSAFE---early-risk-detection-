import React, { useState } from "react";
import "./App.css";
import LoginPage    from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import UploadForm   from "./components/UploadForm";
import Result       from "./components/Result";

/* ── Role badge ──────────────────────────────────────────────────────────── */
const ROLE_LABELS = {
  faculty: { label: "Faculty",              icon: "👩‍🏫", color: "#4f46e5" },
  hod:     { label: "Head of Department",   icon: "🏛️",  color: "#7c3aed" },
  admin:   { label: "Admin",               icon: "⚙️",  color: "#dc2626" },
};

function App() {
  /* ── Auth state ──────────────────────────────────────────────────────── */
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")); }
    catch { return null; }
  });
  const [page,    setPage]    = useState("login"); // "login" | "register"

  /* ── Dashboard state ─────────────────────────────────────────────────── */
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  /* ── If user logs in from LoginPage ─────────────────────────────────── */
  const handleLogin = (loggedUser, redirect) => {
    if (redirect === "register") { setPage("register"); return; }
    setUser(loggedUser);
  };

  /* ── Logout ──────────────────────────────────────────────────────────── */
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
    setResult(null);
    setPage("login");
  };

  /* ── Unauthenticated views ────────────────────────────────────────────── */
  if (!user) {
    return page === "register"
      ? <RegisterPage onBack={() => setPage("login")} />
      : <LoginPage    onLogin={handleLogin} />;
  }

  /* ── Role info ───────────────────────────────────────────────────────── */
  const roleInfo = ROLE_LABELS[user.role] || ROLE_LABELS.faculty;
  const initials = ((user.first_name?.[0] || "") + (user.last_name?.[0] || ""))
    .toUpperCase() || user.username?.[0]?.toUpperCase() || "U";

  return (
    <div className="app-shell">

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="navbar-logo">FS</div>
          <div>
            <div className="navbar-title">FAIL<span>SAFE</span></div>
            <div className="navbar-subtitle">Early Risk Detection System</div>
          </div>
        </div>

        <div className="navbar-right">
          {/* User chip */}
          <div className="user-chip">
            <div
              className="user-avatar"
              style={{ background: `linear-gradient(135deg, ${roleInfo.color}, ${roleInfo.color}99)` }}
            >
              {initials}
            </div>
            <div className="user-info">
              <span className="user-name">
                {user.first_name
                  ? `${user.first_name} ${user.last_name}`.trim()
                  : user.username}
              </span>
              <span className="user-role" style={{ color: roleInfo.color }}>
                {roleInfo.icon} {roleInfo.label}
                {user.department ? ` · ${user.department}` : ""}
              </span>
            </div>
          </div>

          <button
            className="btn-logout"
            onClick={handleLogout}
            id="logout-btn"
            title="Sign out"
          >
            ⎋ Sign Out
          </button>
        </div>
      </nav>

      {/* ── Main Content ───────────────────────────────────────────────── */}
      <main className="main-content">
        <div className="page-header">
          <h1>Student Risk Dashboard</h1>
          <p>
            Welcome back, <strong>
              {user.first_name || user.username}
            </strong>! Upload student data to identify at-risk students using
            XGBoost + SHAP Explainable AI.
          </p>
        </div>

        {/* Upload */}
        <div className="upload-section">
          <UploadForm
            setResult={setResult}
            setLoading={setLoading}
            setError={setError}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner">
            <span style={{ fontSize: 18 }}>⚠️</span>
            <div><strong>Error:</strong> {error}</div>
            <button
              onClick={() => setError(null)}
              style={{
                marginLeft: "auto", background: "none",
                color: "var(--clr-critical)", fontSize: 18,
                border: "none", cursor: "pointer", lineHeight: 1,
              }}
              aria-label="Dismiss error"
            >×</button>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner" />
            <p className="loading-text">Analysing student data…</p>
          </div>
        ) : (
          <Result data={result} currentUser={user} />
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="app-footer">
        FAILSAFE © 2025 — Early Student Risk Detection&nbsp;·&nbsp;
        Powered by XGBoost + SHAP&nbsp;·&nbsp;
        Logged in as <strong>{user.username}</strong>
      </footer>
    </div>
  );
}

export default App;
