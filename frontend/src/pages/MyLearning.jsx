import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { enrollmentsService } from "../services/enrollments";

function MyLearningInner() {
  const { api } = useAuth();
  const enrollApi = useMemo(() => enrollmentsService(api), [api]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await enrollApi.myLearning();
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
  }, [enrollApi]);

  return (
    <div className="container page">
      <h1 className="title">My Learning</h1>
      {loading && <div className="muted">Loading...</div>}
      {error && <div className="alert">{error}</div>}

      {courses.length === 0 && !loading ? (
        <div className="muted">
          No enrollments yet. <Link to="/">Browse courses</Link>
        </div>
      ) : (
        <div className="stack">
          {courses.map((c) => (
            <Link key={c.id} to={`/courses/${c.id}`} className="card">
              <div className="cardBody row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{c.title}</div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    By {c.instructor_name}
                  </div>
                </div>
                <span className="pill">Open</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyLearning() {
  return (
    <ProtectedRoute>
      <MyLearningInner />
    </ProtectedRoute>
  );
}

