import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = React.useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  React.useEffect(() => {
    // default is always dark unless user switches
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  async function onLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="topbar">
      <div className="container">
        <div className="topbarInner">
          <Link className="brand" to="/">
            <span className="brandMark" />
            <span>Course Management System</span>
          </Link>

          <div className="navLinks" aria-label="Primary navigation">
            <NavLink
              to="/"
              className={({ isActive }) => `navLink ${isActive ? "navLinkActive" : ""}`}
              end
            >
              Courses
            </NavLink>
            {user && (
              <NavLink
                to="/my-learning"
                className={({ isActive }) => `navLink ${isActive ? "navLinkActive" : ""}`}
              >
                My Learning
              </NavLink>
            )}
            {user?.role === "instructor" && (
              <NavLink
                to="/instructor/dashboard"
                className={({ isActive }) => `navLink ${isActive ? "navLinkActive" : ""}`}
              >
                Instructor
              </NavLink>
            )}
          </div>

          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button
              className="btn"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="Toggle theme"
              type="button"
            >
              Theme: {theme === "dark" ? "Dark" : "Light"}
            </button>

            {!user ? (
              <>
                <Link className="btn" to="/login">
                  Login
                </Link>
                <Link className="btn btnPrimary" to="/register">
                  Register
                </Link>
              </>
            ) : (
              <>
                <span className="pill">
                  <span className="muted">{user.name}</span>
                  <span className="muted">({user.role})</span>
                </span>
                <button className="btn" onClick={onLogout} type="button">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
