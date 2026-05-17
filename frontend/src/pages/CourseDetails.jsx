import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { coursesService } from "../services/courses";
import { enrollmentsService } from "../services/enrollments";

export function CourseDetails() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();
  const { api, user } = useAuth();

  const coursesApi = useMemo(() => coursesService(api), [api]);
  const enrollApi = useMemo(() => enrollmentsService(api), [api]);

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await coursesApi.get(courseId);
        if (!canceled) {
          setCourse(data.course);
          setLessons(data.lessons || []);
        }
      } catch (e) {
        if (!canceled) setError(e?.response?.data?.message || e.message);
      } finally {
        if (!canceled) setLoading(false);
      }
    })();
    return () => {
      canceled = true;
    };
  }, [coursesApi, courseId]);

  async function onEnroll() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/courses/${courseId}`)}`);
      return;
    }
    setEnrolling(true);
    setError(null);
    try {
      await enrollApi.enroll(courseId);
      navigate("/my-learning");
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) return <div className="container page muted">Loading...</div>;
  if (!course) return <div className="container page">Not found</div>;

  return (
    <div className="container page">
      {error && <div className="alert">{error}</div>}

      <div className="grid">
        <div className="colMain">
          <div className="card">
            <div className="cardBody">
              <h1 className="title">{course.title}</h1>
              <div className="subtitle">By {course.instructor_name}</div>
              <p style={{ lineHeight: 1.65, marginTop: 12 }}>{course.description}</p>

              <div className="divider" style={{ margin: "14px 0" }} />

              <h2 style={{ margin: "0 0 10px", fontSize: 18, letterSpacing: "-0.01em" }}>Lessons (preview)</h2>
              <div className="stack">
                {lessons.map((l) => (
                  <div key={l.id} className="card" style={{ boxShadow: "none" }}>
                    <div className="cardBody row" style={{ justifyContent: "space-between", alignItems: "center" }}>
                      <div className="row">
                        {l.preview_image_url ? (
                          <img src={l.preview_image_url} alt={l.title} className="lessonThumb" />
                        ) : (
                          <div className="lessonThumb" style={{ background: "rgba(255,255,255,0.06)" }} />
                        )}
                        <div>
                          <div style={{ fontWeight: 700 }}>{l.title}</div>
                          <div className="muted" style={{ fontSize: 13 }}>
                            Enroll to watch and download lesson files
                          </div>
                        </div>
                      </div>
                      <Link className="btn" to={`/lessons/${l.id}`}>
                        Open
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="colSide">
          <div className="card">
            {course.thumbnail_url ? (
              <img src={course.thumbnail_url} alt={course.title} className="courseThumb" style={{ height: 190 }} />
            ) : (
              <div style={{ height: 190, background: "rgba(255,255,255,0.06)" }} />
            )}
            <div className="cardBody">
              <button className="btn btnPrimary" onClick={onEnroll} disabled={enrolling} style={{ width: "100%" }}>
                {enrolling ? "Enrolling..." : "Enroll"}
              </button>
              <div className="muted" style={{ marginTop: 10, fontSize: 13 }}>
                Lesson content is available only after enrollment.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
