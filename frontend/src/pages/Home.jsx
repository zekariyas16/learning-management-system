import React, { useEffect, useMemo, useState } from "react";
import { CourseCard } from "../components/CourseCard";
import { useAuth } from "../context/AuthContext";
import { coursesService } from "../services/courses";

export function Home() {
  const { api } = useAuth();
  const coursesApi = useMemo(() => coursesService(api), [api]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await coursesApi.list();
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
  }, [coursesApi]);

  return (
    <div className="container page">
      <section className="hero">
        <div className="card heroBox">
          <div className="cardBody">
            <span className="heroKicker">Learning Portal</span>
            <h1 className="heroHeadline">Course Management System</h1>
            <p className="heroSubline">
              Explore curated courses, enroll in seconds, and unlock your lessons in a focused, modern learning space.
            </p>
          </div>
        </div>
      </section>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="alert">{error}</div>}

      <section className="grid" style={{ marginTop: 16 }}>
        {courses.map((course) => (
          <div key={course.id} className="courseCell">
            <CourseCard course={course} />
          </div>
        ))}
      </section>
    </div>
  );
}
