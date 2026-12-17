import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import AdminSidebar from "../../Components/Admin/AdminSidebar";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFarmers: 0,
    totalProviders: 0,
    pendingProviders: 0,
    totalServices: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/dashboard-stats");

      setStats((previous) => ({
        ...previous,
        ...(data.stats || data),
      }));
    } catch (err) {
      setError(
        err.message ||
          "Unable to load dashboard statistics. Please log in as admin."
      );
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      color: "blue",
      link: "/admin/users",
    },
    {
      title: "Total Farmers",
      value: stats.totalFarmers,
      icon: "🌾",
      color: "green",
      link: "/admin/users",
    },
    {
      title: "Total Providers",
      value: stats.totalProviders,
      icon: "🚜",
      color: "orange",
      link: "/admin/providers",
    },
    {
      title: "Pending Providers",
      value: stats.pendingProviders,
      icon: "⏳",
      color: "purple",
      link: "/admin/providers",
    },
    {
      title: "Total Services",
      value: stats.totalServices,
      icon: "🛠️",
      color: "teal",
      link: "/admin/services",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: "📋",
      color: "red",
      link: "/admin/bookings",
    },
    {
      title: "Pending Bookings",
      value: stats.pendingBookings,
      icon: "📅",
      color: "yellow",
      link: "/admin/bookings",
    },
    {
      title: "Completed Bookings",
      value: stats.completedBookings,
      icon: "✅",
      color: "green",
      link: "/admin/bookings",
    },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Dashboard */}
      <main className="admin-page">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">ADMINISTRATION</p>
            <h1>Admin Dashboard</h1>
            <p className="admin-subtitle">
              Welcome back! Manage your AgriConnect platform from here.
            </p>
          </div>

          <button
            type="button"
            className="admin-refresh-btn"
            onClick={loadDashboard}
            disabled={loading}
          >
            ↻ {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && (
          <div className="admin-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={loadDashboard}>
              Try Again
            </button>
          </div>
        )}

        <section className="admin-welcome-card">
          <div>
            <span className="admin-welcome-label">
              AGRICONNECT CONTROL CENTER
            </span>
            <h2>Growing together with technology 🌱</h2>
            <p>
              Monitor users, approve providers, manage agricultural services,
              and track platform bookings.
            </p>
          </div>
          <div className="admin-welcome-icon">🌿</div>
        </section>

        <section className="admin-stats-section">
          <div className="admin-section-heading">
            <div>
              <h2>Platform Overview</h2>
              <p>Summary of your platform activity</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner"></div>
              <p>Loading dashboard statistics...</p>
            </div>
          ) : (
            <div className="admin-stats-grid">
              {statCards.map((card) => (
                <Link
                  to={card.link}
                  className="admin-stat-card"
                  key={card.title}
                >
                  <div className={`admin-stat-icon ${card.color}`}>
                    {card.icon}
                  </div>

                  <div className="admin-stat-info">
                    <p>{card.title}</p>
                    <h3>{Number(card.value) || 0}</h3>
                  </div>

                  <span className="admin-stat-arrow">↗</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="admin-management-section">
          <div className="admin-section-heading">
            <div>
              <h2>Quick Management</h2>
              <p>Navigate to the main administration pages</p>
            </div>
          </div>

          <div className="admin-management-grid">
            <Link to="/admin/users" className="admin-management-card">
              <div className="admin-management-icon">👥</div>
              <div>
                <h3>Manage Users</h3>
                <p>View users and change eligible user roles.</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/admin/providers" className="admin-management-card">
              <div className="admin-management-icon">🚜</div>
              <div>
                <h3>Provider Approvals</h3>
                <p>Review provider applications and approvals.</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/admin/services" className="admin-management-card">
              <div className="admin-management-icon">🛠️</div>
              <div>
                <h3>Manage Services</h3>
                <p>Monitor agricultural services on the platform.</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/admin/bookings" className="admin-management-card">
              <div className="admin-management-icon">📋</div>
              <div>
                <h3>Manage Bookings</h3>
                <p>Review and track service booking requests.</p>
              </div>
              <span>→</span>
            </Link>
          </div>
        </section>

        <footer className="admin-dashboard-footer">
          <p>© {new Date().getFullYear()} AgriConnect Admin Panel</p>
          <span>Connecting farmers, providers, and opportunities.</span>
        </footer>
      </main>
    </div>
  );
}
