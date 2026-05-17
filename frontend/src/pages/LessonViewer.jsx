import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { lessonsService } from "../services/lessons";

function LessonViewerInner() {
  const { id } = useParams();
  const lessonId = Number(id);
  const navigate = useNavigate();
  const { api } = useAuth();
  const lessonsApi = useMemo(() => lessonsService(api), [api]);

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await lessonsApi.get(lessonId);
      setLesson(data.lesson);
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <h1 className="title" style={{ margin: 0 }}>
          Lesson Viewer
        </h1>
        <button className="btn" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      {!lesson && (
        <div className="card">
          <div className="cardBody">
            <div className="muted" style={{ marginBottom: 10 }}>
              To view lesson content you must be enrolled in the course.
            </div>
            <button className="btn btnPrimary" onClick={load} disabled={loading}>
              {loading ? "Loading..." : "Load lesson"}
            </button>
            {error && <div className="alert" style={{ marginTop: 12 }}>{error}</div>}
          </div>
        </div>
      )}

      {lesson && (
        <div className="stack">
          <div className="card">
            <div className="cardBody">
              <h2 style={{ margin: 0, fontSize: 20 }}>{lesson.title}</h2>
            </div>
          </div>

          <div className="card">
            <div style={{ position: "relative", width: "100%", paddingTop: "56.25%" }}>
              <video
                src={lesson.video_url}
                controls
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }}
              />
            </div>
          </div>

          <div className="row">
            {lesson.pdf_url ? (
              <a className="btn" href={lesson.pdf_url} target="_blank" rel="noreferrer">
                Open PDF
              </a>
            ) : (
              <div className="muted">No PDF attached for this lesson.</div>
            )}
          </div>

          <div className="muted" style={{ fontSize: 13 }}>
            To view lesson content you must be enrolled in the course.
            If you got a 403 earlier, go back to the course and enroll first. <Link to="/">Browse courses</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function LessonViewer() {
  return (
    <ProtectedRoute>
      <LessonViewerInner />
    </ProtectedRoute>
  );
}

