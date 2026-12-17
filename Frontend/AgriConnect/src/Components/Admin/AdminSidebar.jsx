import { NavLink, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

export default function AdminSidebar() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <span className="admin-brand-icon">🌱</span>
        <div>
          <h2>AgriConnect</h2>
          <p>Admin Panel</p>
        </div>
      </div>

      <nav className="admin-sidebar-nav">
        <p className="admin-nav-heading">MAIN MENU</p>

        <NavLink to="/admin/dashboard" className="admin-nav-link">
          <span>▦</span> Dashboard
        </NavLink>

        <NavLink to="/admin/users" className="admin-nav-link">
          <span>♙</span> Manage Users
        </NavLink>

        <NavLink to="/admin/providers" className="admin-nav-link">
          <span>✓</span> Provider Approvals
        </NavLink>

        <NavLink to="/admin/services" className="admin-nav-link">
          <span>⚙</span> Manage Services
        </NavLink>

        <NavLink to="/admin/bookings" className="admin-nav-link">
          <span>▤</span> Manage Bookings
        </NavLink>
      </nav>

      <button className="admin-sidebar-logout" onClick={logout}>
        ↪ Log Out
      </button>
    </aside>
  );
}