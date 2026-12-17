import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import "./AdminSidebar.css";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function logout() {
    closeSidebar();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <>
      <button
        type="button"
        className={`admin-sidebar-toggle${sidebarOpen ? " is-open" : ""}`}
        onClick={() => setSidebarOpen((open) => !open)}
        aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? <FaTimes /> : <FaBars />}
      </button>

      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      <aside className={`admin-sidebar${sidebarOpen ? " sidebar-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-icon">🌱</span>
          <div>
            <h2>AgriConnect</h2>
            <p>Admin Panel</p>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          <p className="admin-nav-heading">MAIN MENU</p>

          <NavLink
            to="/admin/dashboard"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink
            to="/admin/users"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <span>♙</span> Manage Users
          </NavLink>

          <NavLink
            to="/admin/providers"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <span>✓</span> Provider Approvals
          </NavLink>

          <NavLink
            to="/admin/services"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <span>⚙</span> Manage Services
          </NavLink>

          <NavLink
            to="/admin/bookings"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <span>▤</span> Manage Bookings
          </NavLink>
        </nav>

        <button className="admin-sidebar-logout" onClick={logout}>
          ↪ Log Out
        </button>
      </aside>
    </>
  );
}
