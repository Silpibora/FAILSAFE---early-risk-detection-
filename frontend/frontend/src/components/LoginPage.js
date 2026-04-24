import React, { useState } from "react";
import { loginUser } from "../services/api";

const LoginPage = ({ onLogin }) => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await loginUser(form.username, form.password);
      const { access, refresh, user } = res.data;
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("user", JSON.stringify(user));
      onLogin(user);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.non_field_errors?.[0] ||
        "Invalid username or password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-logo">FS</div>
          <div>
            <div className="auth-title">FAIL<span>SAFE</span></div>
            <div className="auth-subtitle">Early Student Risk Detection</div>
          </div>
        </div>

        <h2 className="auth-heading">Sign in to your account</h2>

        {error && (
          <div className="auth-error">
            <span>⚠️</span> {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              name="username"
              placeholder="Enter your username"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn-primary auth-submit"
            disabled={loading}
            id="login-btn"
          >
            {loading ? (
              <>
                <span className="btn-spinner" /> Signing in…
              </>
            ) : (
              "Sign In →"
            )}
          </button>
        </form>

        <div className="auth-switch">
          Don't have an account?{" "}
          <button
            className="link-btn"
            onClick={() => onLogin(null, "register")}
            id="go-register"
          >
            Create account
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
