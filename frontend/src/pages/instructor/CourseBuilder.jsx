import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { InstructorRoute } from "../../components/InstructorRoute";
import { useAuth } from "../../context/AuthContext";
import { coursesService } from "../../services/courses";

function CourseBuilderInner() {
  const { id } = useParams();
  const courseId = Number(id);
  const { api } = useAuth();
  const coursesApi = useMemo(() => coursesService(api), [api]);

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [title, setTitle] = useState("");
  const [video, setVideo] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  async function loadCourse() {
    const data = await coursesApi.get(courseId);
    setCourse(data.course);
    setLessons(data.lessons || []);
  }

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        await loadCourse();
      } catch (e) {
        if (!canceled) setError(e?.response?.data?.message || e.message);
      }
    })();
    return () => {
      canceled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function addLesson(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!video) {
      setError("Video is required.");
      return;
    }

    setLoading(true);
    try {
      await coursesApi.addLesson({ courseId, title, videoFile: video, pdfFile: pdf });
      setMessage("Lesson uploaded.");
      setTitle("");
      setVideo(null);
      setPdf(null);
      e.target.reset();
      await loadCourse();
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }

  async function onDeleteLesson(lessonId) {
    if (!window.confirm("Delete this lesson (video/PDF will be deleted from Cloudinary too)?")) return;
    setError(null);
    setMessage(null);
    try {
      await coursesApi.deleteLesson(lessonId);
      setMessage("Lesson deleted.");
      await loadCourse();
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 900 }}>
      <h1 className="title">Course Builder</h1>
      <div className="subtitle">
        Course ID: {courseId}
        {course ? ` - ${course.title}` : ""}
      </div>

      {message && <div className="alert success">{message}</div>}
      {error && <div className="alert">{error}</div>}

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="cardBody">
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Existing lessons</div>
          {lessons.length === 0 ? (
            <div className="muted">No lessons yet.</div>
          ) : (
            <div className="stack">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="card" style={{ boxShadow: "none" }}>
                  <div className="cardBody row" style={{ justifyContent: "space-between" }}>
                    <div className="row">
                      {lesson.preview_image_url ? (
                        <img
                          src={lesson.preview_image_url}
                          alt={lesson.title}
                          style={{
                            width: 96,
                            height: 54,
                            objectFit: "cover",
                            borderRadius: 10,
                            border: "1px solid var(--border)",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 96,
                            height: 54,
                            borderRadius: 10,
                            background: "rgba(255,255,255,0.06)",
                          }}
                        />
                      )}

                      <div>
                        <div style={{ fontWeight: 700 }}>{lesson.title}</div>
                        <div className="muted" style={{ fontSize: 13 }}>
                          Lesson ID: {lesson.id}
                        </div>
                      </div>
                    </div>

                    <button className="btn btnDanger" onClick={() => onDeleteLesson(lesson.id)} type="button">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form className="card" onSubmit={addLesson}>
        <div className="cardBody stack">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Lesson Title
            </div>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Video (required)
            </div>
            <input
              className="input"
              type="file"
              accept="video/*"
              onChange={(e) => setVideo(e.target.files?.[0] || null)}
            />
          </div>

          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              PDF (optional)
            </div>
            <input
              className="input"
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdf(e.target.files?.[0] || null)}
            />
          </div>

          <button className="btn btnPrimary" disabled={loading} type="submit">
            {loading ? "Uploading..." : "Add Lesson"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function CourseBuilder() {
  return (
    <InstructorRoute>
      <CourseBuilderInner />
    </InstructorRoute>
  );
}

