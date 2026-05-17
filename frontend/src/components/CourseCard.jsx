import React from "react";
import { Link } from "react-router-dom";

export function CourseCard({ course }) {
  return (
    <article className="card courseCard">
      {course.thumbnail_url ? (
        <img src={course.thumbnail_url} alt={course.title} className="courseThumb" />
      ) : (
        <div className="courseThumbFallback" />
      )}

      <div className="cardBody">
        <div className="courseMeta">
          <div>
            <h3 className="courseName">{course.title}</h3>
            <div className="courseBy">By {course.instructor_name}</div>
          </div>
          <span className="pill" style={{ fontSize: 12 }}>
            Course
          </span>
        </div>

        <p className="courseDescription">
          {course.description?.slice(0, 128)}
          {course.description?.length > 128 ? "..." : ""}
        </p>

        <div style={{ marginTop: 14 }}>
          <Link to={`/courses/${course.id}`} className="btn btnPrimary">
            View Course
          </Link>
        </div>
      </div>
    </article>
  );
}

