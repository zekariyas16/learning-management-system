import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { InstructorRoute } from "../../components/InstructorRoute";
import { useAuth } from "../../context/AuthContext";
import { coursesService } from "../../services/courses";

function CreateCourseInner() {
  const { api } = useAuth();
  const coursesApi = useMemo(() => coursesService(api), [api]);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await coursesApi.create({ title, description, thumbnailFile: thumbnail });
      navigate(`/instructor/courses/${data.course.id}/builder`);
    } catch (err) {
      setError(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <h1 className="title">Create Course</h1>
      {error && <div className="alert">{error}</div>}

      <form className="card" onSubmit={onSubmit}>
        <div className="cardBody stack">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Title
            </div>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Description
            </div>
            <textarea className="textarea" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Thumbnail (optional)
            </div>
            <input className="input" type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
          </div>
          <button className="btn btnPrimary" disabled={loading} type="submit">
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function CreateCourse() {
  return (
    <InstructorRoute>
      <CreateCourseInner />
    </InstructorRoute>
  );
}

