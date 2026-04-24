import React, { useState } from "react";
import { registerUser } from "../services/api";

const ROLES = [
  { value: "faculty", label: "👩‍🏫 Faculty" },
  { value: "hod",     label: "🏛️ Head of Department (HOD)" },
];

const RegisterPage = ({ onBack }) => {
  const [form, setForm] = useState({
    username:    "",
    email:       "",
    first_name:  "",
    last_name:   "",
    password:    "",
    password2:   "",
    role:        "faculty",
    department:  "",
    institution: "",
  });
  const [error, setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.password2) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await registerUser(form);
      setSuccess(true);
    } catch (err) {
      console.error("Registration error:", err?.response?.data);
      const data = err?.response?.data;
      if (!data) {
        setError("Cannot reach server. Is the backend running on port 8000?");
      } else if (typeof data === "object") {
        // Django DRF returns {field: ["error msg"]} or {detail: "msg"}
        const msgs = Object.entries(data)
          .flatMap(([k, v]) => {
            const val = Array.isArray(v) ? v[0] : v;
            return k === "non_field_errors" ? [val] : [`${k}: ${val}`];
          })
          .join("  ·  ");
        setError(msgs);
      } else {
        setError(String(data));
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🎉</div>
          <h2 className="auth-heading">Account Created!</h2>
          <p style={{ color: "var(--clr-text-muted)", marginBottom: 24, fontSize: 14 }}>
            Your account has been created successfully. You can now sign in.
          </p>
          <button className="btn-primary auth-submit" onClick={onBack} id="go-login-after-register">
            Go to Sign In →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide card">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-logo">FS</div>
          <div>
            <div className="auth-title">FAIL<span>SAFE</span></div>
            <div className="auth-subtitle">Early Student Risk Detection</div>
          </div>
        </div>

        <h2 className="auth-heading">Create your account</h2>

        {error && (
          <div className="auth-error">
            <span>⚠️</span> {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Name row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-first">First Name</label>
              <input
                id="reg-first"
                type="text"
                name="first_name"
                placeholder="First name"
                value={form.first_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-last">Last Name</label>
              <input
                id="reg-last"
                type="text"
                name="last_name"
                placeholder="Last name"
                value={form.last_name}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Username + Email */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-username">Username *</label>
              <input
                id="reg-username"
                type="text"
                name="username"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-email">Email *</label>
              <input
                id="reg-email"
                type="email"
                name="email"
                placeholder="you@institution.edu"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Password row */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-pass">Password *</label>
              <input
                id="reg-pass"
                type="password"
                name="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-pass2">Confirm Password *</label>
              <input
                id="reg-pass2"
                type="password"
                name="password2"
                placeholder="Re-enter password"
                value={form.password2}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Role */}
          <div className="form-group">
            <label htmlFor="reg-role">Role *</label>
            <select
              id="reg-role"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Department + Institution */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reg-dept">Department</label>
              <input
                id="reg-dept"
                type="text"
                name="department"
                placeholder="e.g. Computer Science"
                value={form.department}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-inst">Institution</label>
              <input
                id="reg-inst"
                type="text"
                name="institution"
                placeholder="e.g. MIT College"
                value={form.institution}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary auth-submit"
            disabled={loading}
            id="register-btn"
          >
            {loading ? (
              <><span className="btn-spinner" /> Creating account…</>
            ) : (
              "Create Account →"
            )}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?{" "}
          <button className="link-btn" onClick={onBack} id="go-login">
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
