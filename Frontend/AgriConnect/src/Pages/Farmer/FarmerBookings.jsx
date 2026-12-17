import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
  FaClipboardList,
  FaTractor,
} from "react-icons/fa";

import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import { getMyBookings } from "../../services/farmerService";

import "./FarmerBookings.css";

function FarmerBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getMyBookings();

      const list = Array.isArray(result)
        ? result
        : result?.bookings ||
          result?.data?.bookings ||
          (Array.isArray(result?.data) ? result.data : []);

      setBookings(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter(
          (booking) =>
            String(booking.status || "").toLowerCase() === filter
        );

  const getStatusIcon = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "completed") return <FaCheckCircle />;
    if (value === "cancelled" || value === "rejected") {
      return <FaTimesCircle />;
    }

    return <FaClock />;
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "Not specified"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard farmer-bookings-page">
        <FarmerNavbar
          title="My Bookings"
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="farmer-dashboard-content">
          <section className="bookings-heading">
            <div>
              <span className="bookings-eyebrow">FARMER PANEL</span>
              <h1>My Bookings</h1>
              <p>Track your equipment and labour service requests.</p>
            </div>

            <button
              type="button"
              className="bookings-refresh-btn"
              onClick={loadBookings}
              disabled={loading}
            >
              <FaSyncAlt /> Refresh
            </button>
          </section>

          <section className="bookings-summary">
            <div className="booking-summary-card">
              <span>Total Bookings</span>
              <strong>{bookings.length}</strong>
            </div>

            <div className="booking-summary-card">
              <span>Pending</span>
              <strong>
                {
                  bookings.filter(
                    (b) => String(b.status).toLowerCase() === "pending"
                  ).length
                }
              </strong>
            </div>

            <div className="booking-summary-card">
              <span>Accepted</span>
              <strong>
                {
                  bookings.filter(
                    (b) => String(b.status).toLowerCase() === "accepted"
                  ).length
                }
              </strong>
            </div>

            <div className="booking-summary-card">
              <span>Completed</span>
              <strong>
                {
                  bookings.filter(
                    (b) => String(b.status).toLowerCase() === "completed"
                  ).length
                }
              </strong>
            </div>
          </section>

          <section className="bookings-list-section">
            <div className="bookings-list-header">
              <div>
                <h2>Booking History</h2>
                <p>View the current status of each request.</p>
              </div>

              <div className="bookings-filter">
                <label htmlFor="booking-status-filter">Status</label>
                <select
                  id="booking-status-filter"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All Bookings</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="bookings-message">
                Loading your bookings...
              </div>
            ) : error ? (
              <div className="bookings-error">
                <p>{error}</p>
                <button type="button" onClick={loadBookings}>
                  Try Again
                </button>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="bookings-empty">
                <div className="bookings-empty-icon">
                  <FaClipboardList />
                </div>
                <h3>
                  {filter === "all"
                    ? "No bookings yet"
                    : "No bookings found"}
                </h3>
                <p>
                  {filter === "all"
                    ? "Explore available services and make your first booking."
                    : "Try selecting another booking status."}
                </p>

                {filter === "all" && (
                  <Link to="/farmer/services" className="bookings-browse-btn">
                    <FaTractor /> Browse Services
                  </Link>
                )}
              </div>
            ) : (
              <div className="bookings-table-wrapper">
                <table className="bookings-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Provider</th>
                      <th>Booking Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBookings.map((booking) => {
                      const status = String(
                        booking.status || "pending"
                      ).toLowerCase();

                      return (
                        <tr key={booking._id}>
                          <td>
                            <div className="booking-service-cell">
                              <div className="booking-service-icon">
                                <FaTractor />
                              </div>
                              <div>
                                <strong>
                                  {booking.service?.title ||
                                    booking.serviceTitle ||
                                    "Service"}
                                </strong>
                                <span>
                                  {booking.service?.category || "AgriConnect"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {booking.provider?.name ||
                              booking.service?.provider?.name ||
                              "Not assigned"}
                          </td>

                          <td>
                            <span className="booking-date">
                              <FaCalendarAlt />
                              {formatDate(
                                booking.requestedDate || booking.bookingDate
                              )}
                            </span>
                          </td>

                          <td className="booking-amount">
                            ₹
                            {Number(
                              booking.totalPrice ?? booking.amount ?? 0
                            ).toLocaleString("en-IN")}
                          </td>

                          <td>
                            <span
                              className={`booking-status status-${status.replace(
                                /[^a-z0-9-]/g,
                                ""
                              )}`}
                            >
                              {getStatusIcon(status)}
                              {status.charAt(0).toUpperCase() +
                                status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default FarmerBookings;
