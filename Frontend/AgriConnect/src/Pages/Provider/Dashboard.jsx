
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaTractor,
  FaUsers,
  FaClipboardList,
  FaRupeeSign,
  FaPlus,
  FaArrowRight,
  FaTools,
  FaCalendarCheck,
} from "react-icons/fa";

import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./ProviderDashboard.css";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({
    totalServices: 0,
    activeServices: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view your provider dashboard.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/services/mine`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load your provider services."
          );
        }

        const serviceList = Array.isArray(data.services)
          ? data.services
          : [];

        setServices(serviceList);

        setStats({
          totalServices: serviceList.length,
          activeServices: serviceList.filter(
            (service) => service.isAvailable
          ).length,
        });

        setError("");
      } catch (err) {
        setError(err.message || "Something went wrong while loading data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Services",
      value: stats.totalServices,
      icon: <FaTools />,
      description: "Services you have listed",
    },
    {
      title: "Active Services",
      value: stats.activeServices,
      icon: <FaTractor />,
      description: "Currently available",
    },
    {
      title: "Booking Requests",
      value: "—",
      icon: <FaClipboardList />,
      description: "Connect booking API to view",
    },
    {
      title: "Total Earnings",
      value: "—",
      icon: <FaRupeeSign />,
      description: "Connect payment data to view",
    },
  ];

  return (
    <div className="provider-dashboard">
      <ProviderSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="provider-main">
        <ProviderNavbar
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className="provider-content">
          {/* Welcome section */}
          <section className="provider-welcome">
            <div>
              <h1>
                Welcome back, {user.name || "Provider"}!
              </h1>
              <p>
                Manage your agricultural services and keep track of your
                availability from one place.
              </p>
            </div>

            <Link to="/provider/services" className="provider-btn">
              <FaPlus /> Add New Service
            </Link>
          </section>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              style={{
                padding: "14px 16px",
                marginBottom: "22px",
                borderRadius: "10px",
                background: "#fff0f0",
                color: "#a33434",
              }}
            >
              {error}
            </div>
          )}

          {/* Dashboard statistics */}
          <section className="provider-stats">
            {statCards.map((item) => (
              <div className="provider-stat-card" key={item.title}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "15px",
                  }}
                >
                  <h3 style={{ margin: 0 }}>{item.title}</h3>

                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "38px",
                      height: "38px",
                      borderRadius: "10px",
                      background: "#e8f5eb",
                      color: "#218347",
                      fontSize: "17px",
                    }}
                  >
                    {item.icon}
                  </span>
                </div>

                <h2>{loading ? "..." : item.value}</h2>
                <p>{item.description}</p>
              </div>
            ))}
          </section>

          {/* My services */}
          <section className="provider-panel">
            <div className="provider-panel-header">
              <h2>My Agricultural Services</h2>

              <Link to="/provider/services">
                Manage Services <FaArrowRight />
              </Link>
            </div>

            {loading ? (
              <div className="provider-empty-state">
                Loading your services...
              </div>
            ) : services.length === 0 ? (
              <div className="provider-empty-state">
                <FaTractor
                  size={34}
                  style={{ marginBottom: "14px", color: "#43834e" }}
                />
                <h3>No services listed yet</h3>
                <p>
                  Add your equipment or labour services to make them
                  available to farmers.
                </p>

                <div style={{ marginTop: "18px" }}>
                  <Link to="/provider/services" className="provider-btn">
                    <FaPlus /> Add Your First Service
                  </Link>
                </div>
              </div>
            ) : (
              <div className="provider-services-grid">
                {services.slice(0, 6).map((service) => (
                  <article
                    className="provider-service-card"
                    key={service._id}
                  >
                    <div className="provider-service-image">
                      {service.image ? (
                        <img
                          src={service.image}
                          alt={service.title}
                        />
                      ) : service.category === "equipment" ? (
                        <FaTractor />
                      ) : (
                        <FaUsers />
                      )}
                    </div>

                    <div className="provider-service-details">
                      <h3>{service.title}</h3>

                      <p>
                        <strong>Category:</strong>{" "}
                        {service.category || "Agricultural service"}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {service.location || "Not specified"}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span className="provider-service-price">
                          ₹{service.price} / {service.priceUnit}
                        </span>

                        <span
                          className={`provider-status ${
                            service.isAvailable ? "active" : "inactive"
                          }`}
                        >
                          {service.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Quick actions */}
          <section className="provider-panel">
            <div className="provider-panel-header">
              <h2>Quick Actions</h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "15px",
              }}
            >
              <Link
                to="/provider/services"
                className="provider-btn"
                style={{ minHeight: "52px" }}
              >
                <FaTools /> Manage Services
              </Link>

              <Link
                to="/provider/bookings"
                className="provider-btn provider-btn-outline"
                style={{ minHeight: "52px" }}
              >
                <FaCalendarCheck /> View Booking Requests
              </Link>

              <Link
                to="/provider/profile"
                className="provider-btn provider-btn-outline"
                style={{ minHeight: "52px" }}
              >
                <FaUsers /> Manage Profile
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
