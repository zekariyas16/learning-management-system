import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
      navigate(next);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <h1 className="title">Login</h1>
      <p className="subtitle">Email login. You must be enrolled to view lesson content.</p>

      {error && <div className="alert">{error}</div>}

      <form onSubmit={onSubmit} className="card">
        <div className="cardBody stack">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Email
            </div>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
          </div>
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Password
            </div>
            <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
          </div>
          <button className="btn btnPrimary" disabled={loading} type="submit">
            {loading ? "Signing in…" : "Login"}
          </button>
        </div>
      </form>

      <div style={{ marginTop: 14 }} className="muted">
        No account? <Link to="/register">Register</Link>
      </div>
    </div>
  );
}

