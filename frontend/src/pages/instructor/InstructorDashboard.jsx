import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { InstructorRoute } from "../../components/InstructorRoute";
import { useAuth } from "../../context/AuthContext";

function InstructorDashboardInner() {
  const { api } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/instructor/courses");
        if (!canceled) setCourses(data.courses || []);
      } catch (e) {
        if (!canceled) setError(e?.response?.data?.message || e.message);
      } finally {
        if (!canceled) setLoading(false);
      }
    })();
    return () => {
      canceled = true;
    };
  }, [api]);

  return (
    <div className="container page">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <h1 className="title">Instructor Dashboard</h1>
          <div className="subtitle">Create courses and manage lessons (add/delete).</div>
        </div>
        <Link className="btn btnPrimary" to="/instructor/courses/new">
          Create Course
        </Link>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="alert">{error}</div>}

      <div className="grid">
        {courses.map((c) => (
          <div key={c.id} className="courseCell">
            <div className="card">
              {c.thumbnail_url ? (
                <img src={c.thumbnail_url} alt={c.title} className="courseThumb" style={{ height: 140 }} />
              ) : (
                <div style={{ height: 140, background: "rgba(255,255,255,0.06)" }} />
              )}
              <div className="cardBody stack">
                <div style={{ fontWeight: 700 }}>{c.title}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {c.description?.slice(0, 80)}
                  {c.description?.length > 80 ? "..." : ""}
                </div>
                <div className="row">
                  <Link className="btn" to={`/courses/${c.id}`}>
                    View
                  </Link>
                  <Link className="btn btnPrimary" to={`/instructor/courses/${c.id}/builder`}>
                    Manage Lessons
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InstructorDashboard() {
  return (
    <InstructorRoute>
      <InstructorDashboardInner />
    </InstructorRoute>
  );
}
