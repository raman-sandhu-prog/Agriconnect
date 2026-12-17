
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaTractor,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaRupeeSign,
  FaSearch,
  FaCalendarAlt,
  FaSyncAlt,
  FaUserCircle,
  FaUserPlus,
  FaTimes,
} from "react-icons/fa";

import { getFarmerDashboard } from "../../services/farmerService";
import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";

import "./farmerDashboard.css";

const FarmerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Provider request form
  const [showProviderForm, setShowProviderForm] = useState(false);
  const [providerForm, setProviderForm] = useState({
    serviceType: "equipment",
    location: "",
    description: "",
  });
  const [requestStatus, setRequestStatus] = useState("none");
  const [requestMessage, setRequestMessage] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getFarmerDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    loadProviderRequestStatus();
  }, []);

  const loadProviderRequestStatus = async () => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      const response = await fetch(
        "http://localhost:5000/api/farmer/provider-request",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load request status.");
      }

      const status = data.request?.status || "none";

      setRequestStatus(status);

      if (status === "pending") {
        setRequestMessage("Your request is awaiting admin approval.");
      } else if (status === "approved") {
        setRequestMessage("Your provider request has been approved.");
      } else if (status === "rejected") {
        setRequestMessage("Your previous request was rejected. You can apply again.");
      }
    } catch (err) {
      console.error("Provider request status error:", err);
    }
  };

  const stats = dashboard?.stats || {};
  const recentBookings = dashboard?.recentBookings || [];

  const cards = [
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? 0,
      icon: <FaClipboardList />,
      color: "blue",
    },
    {
      title: "Pending Requests",
      value: stats.pendingBookings ?? 0,
      icon: <FaClock />,
      color: "orange",
    },
    {
      title: "Accepted Bookings",
      value: stats.acceptedBookings ?? 0,
      icon: <FaCheckCircle />,
      color: "green",
    },
    {
      title: "Completed Bookings",
      value: stats.completedBookings ?? 0,
      icon: <FaTractor />,
      color: "purple",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "").toLowerCase();

    if (normalized === "accepted" || normalized === "completed") {
      return "status-success";
    }

    if (normalized === "rejected" || normalized === "cancelled") {
      return "status-danger";
    }

    return "status-pending";
  };

  const handleProviderInput = (event) => {
    const { name, value } = event.target;

    setProviderForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // UI only for now. Backend integration comes next.
  const handleProviderRequest = async (event) => {
    event.preventDefault();

    if (requestLoading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setRequestMessage("Your session has expired. Please log in again.");
      return;
    }

    setRequestLoading(true);
    setRequestMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/farmer/provider-request",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            serviceType: providerForm.serviceType,
            location: providerForm.location.trim(),
            description: providerForm.description.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit your application.");
      }

      setRequestStatus(data.request?.status || "pending");
      setRequestMessage(
        data.message || "Your application was submitted for admin approval."
      );

      setProviderForm((previous) => ({
        ...previous,
        location: "",
        description: "",
      }));
    } catch (error) {
      console.error("Provider request submission error:", error);
      setRequestMessage(error.message || "Unable to submit your application.");
    } finally {
      setRequestLoading(false);
    }
  };



  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard">
        <FarmerNavbar
          title="Farmer Dashboard"
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="farmer-dashboard-content">
          {loading ? (
            <div className="dashboard-message">
              <div className="dashboard-spinner" />
              <p>Loading your AgriConnect dashboard...</p>
            </div>
          ) : (
            <>
              <header className="farmer-dashboard-header">
                <div>
                  <span className="dashboard-eyebrow">
                    FARMER PANEL
                  </span>
                  <h1>Farmer Dashboard</h1>
                  <p>
                    Manage your bookings and find the right
                    agricultural services.
                  </p>
                </div>

                <button
                  type="button"
                  className="dashboard-refresh-btn"
                  onClick={loadDashboard}
                  disabled={loading}
                >
                  <FaSyncAlt /> Refresh
                </button>
              </header>

              {error && (
                <div className="dashboard-error" role="alert">
                  <strong>Unable to load dashboard.</strong>
                  <p>{error}</p>
                  <button type="button" onClick={loadDashboard}>
                    Try Again
                  </button>
                </div>
              )}

              <section className="farmer-stats-grid">
                {cards.map((card) => (
                  <article
                    className="farmer-stat-card"
                    key={card.title}
                  >
                    <div className={`farmer-stat-icon ${card.color}`}>
                      {card.icon}
                    </div>
                    <div>
                      <p>{card.title}</p>
                      <h2>{card.value}</h2>
                    </div>
                  </article>
                ))}
              </section>

              {/* Become a Provider */}
              <section className="farmer-provider-request">
                <div className="farmer-provider-request-content">
                  <div className="farmer-provider-request-icon">
                    <FaTractor />
                  </div>

                  <div className="farmer-provider-request-text">
                    <span>GROW WITH AGRICONNECT</span>
                    <h2>Become a Service Provider</h2>
                    <p>
                      Have a tractor, farming equipment, or agricultural
                      labour services? Apply to offer your services to
                      other farmers.
                    </p>

                    {requestStatus === "pending" && (
                      <p className="farmer-provider-request-status">
                        Your request is pending admin approval.
                      </p>
                    )}

                    {requestStatus === "approved" && (
                      <p className="farmer-provider-request-status">
                        Your provider request has been approved.
                      </p>
                    )}

                    {requestStatus === "rejected" && (
                      <p className="farmer-provider-request-status">
                        Your request was rejected. You may submit it again.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="farmer-provider-request-button"
                    onClick={() => {
                      setRequestMessage("");
                      setShowProviderForm((previous) => !previous);
                    }}
                    disabled={requestStatus === "pending" ||
                      requestStatus === "approved"}
                  >
                    {showProviderForm ? (
                      <>
                        <FaTimes /> Close
                      </>
                    ) : (
                      <>
                        <FaUserPlus /> Become a Provider
                      </>
                    )}
                  </button>
                </div>

                {showProviderForm && (
                  <form
                    className="farmer-provider-request-form"
                    onSubmit={handleProviderRequest}
                  >
                    <h3>Provider Application</h3>
                    <p>
                      Tell us which agricultural services you want to offer.
                    </p>

                    <div className="farmer-provider-request-fields">
                      <label>
                        Service Type
                        <select
                          name="serviceType"
                          value={providerForm.serviceType}
                          onChange={handleProviderInput}
                          required
                        >
                          <option value="equipment">
                            Farming Equipment
                          </option>
                          <option value="labour">
                            Agricultural Labour
                          </option>
                          <option value="both">
                            Both Equipment and Labour
                          </option>
                        </select>
                      </label>

                      <label>
                        Service Location
                        <input
                          type="text"
                          name="location"
                          value={providerForm.location}
                          onChange={handleProviderInput}
                          placeholder="Enter your village or city"
                          required
                          maxLength={150}
                        />
                      </label>

                      <label className="farmer-provider-request-description">
                        Description
                        <textarea
                          name="description"
                          value={providerForm.description}
                          onChange={handleProviderInput}
                          placeholder="Describe your equipment or services..."
                          required
                          minLength={10}
                          maxLength={1000}
                          rows={4}
                        />
                      </label>
                    </div>

                    {requestMessage && (
                      <p
                        className="farmer-provider-request-message"
                        role="status"
                      >
                        {requestMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="farmer-provider-request-submit"
                      disabled={
                        requestLoading ||
                        requestStatus === "pending" ||
                        requestStatus === "approved"
                      }
                    >
                      {requestLoading ? "Submitting..." : "Submit Approval Request"}
                    </button>
                  </form>
                )}
              </section>

              <section className="farmer-quick-actions">
                <h2>Quick Actions</h2>

                <div className="farmer-actions-grid">
                  <Link
                    to="/farmer/services"
                    className="farmer-action-card"
                  >
                    <FaSearch />
                    <div>
                      <h3>Find Services</h3>
                      <p>Explore equipment and labour services.</p>
                    </div>
                  </Link>

                  <Link
                    to="/farmer/bookings"
                    className="farmer-action-card"
                  >
                    <FaCalendarAlt />
                    <div>
                      <h3>My Bookings</h3>
                      <p>Track your service requests.</p>
                    </div>
                  </Link>

                  <Link
                    to="/farmer/profile"
                    className="farmer-action-card"
                  >
                    <FaUserCircle />
                    <div>
                      <h3>My Profile</h3>
                      <p>View and update your account details.</p>
                    </div>
                  </Link>
                </div>
              </section>

              <section className="farmer-recent-bookings">
                <div className="farmer-section-heading">
                  <div>
                    <h2>Recent Bookings</h2>
                    <p>Your latest agricultural service requests.</p>
                  </div>

                  <Link
                    to="/farmer/bookings"
                    className="farmer-view-all"
                  >
                    View All
                  </Link>
                </div>

                {!error && recentBookings.length === 0 ? (
                  <div className="farmer-empty-state">
                    <FaClipboardList />
                    <h3>No bookings yet</h3>
                    <p>
                      Explore available services and make your first
                      booking.
                    </p>
                    <Link
                      to="/farmer/services"
                      className="farmer-primary-btn"
                    >
                      Browse Services
                    </Link>
                  </div>
                ) : (
                  recentBookings.length > 0 && (
                    <div className="farmer-table-wrapper">
                      <table className="farmer-bookings-table">
                        <thead>
                          <tr>
                            <th>Service</th>
                            <th>Provider</th>
                            <th>Requested Date</th>
                            <th>Total Price</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentBookings.map((booking) => (
                            <tr key={booking._id}>
                              <td>
                                {booking.service?.title ||
                                  "Service unavailable"}
                              </td>
                              <td>{booking.provider?.name || "—"}</td>
                              <td>{formatDate(booking.requestedDate)}</td>
                              <td>
                                <FaRupeeSign className="rupee-icon" />
                                {Number(
                                  booking.totalPrice || 0
                                ).toLocaleString("en-IN")}
                              </td>
                              <td>
                                <span
                                  className={`booking-status ${getStatusClass(
                                    booking.status
                                  )}`}
                                >
                                  {booking.status || "pending"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default FarmerDashboard;
