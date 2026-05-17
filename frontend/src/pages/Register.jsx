import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name, email, password, role });
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 600 }}>
      <h1 className="title">Register</h1>
      <p className="subtitle">Choose your role. Instructors can upload courses and lessons.</p>

      {error && <div className="alert">{error}</div>}

      <form onSubmit={onSubmit} className="card">
        <div className="cardBody stack">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Name
            </div>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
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
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Role
            </div>
            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
          </div>
          <button className="btn btnPrimary" disabled={loading} type="submit">
            {loading ? "Creating…" : "Create account"}
          </button>
        </div>
      </form>

      <div style={{ marginTop: 14 }} className="muted">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </div>
  );
}

