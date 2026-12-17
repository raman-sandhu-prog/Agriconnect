import { useCallback, useEffect, useMemo, useState } from "react";
import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./Bookings.css";

const API_URL = "http://localhost:5000/api/bookings";

const FILTERS = [
  "all",
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
];

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not specified";

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getToken = () => localStorage.getItem("token");

function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/provider`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load booking requests."
        );
      }

      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateStatus = async (bookingId, status) => {
    const actionText = {
      accepted: "accept",
      rejected: "reject",
      completed: "complete",
    }[status];

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this booking?`
    );

    if (!confirmed) return;

    setActionId(bookingId);
    setError("");
    setSuccess("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(`${API_URL}/${bookingId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking status.");
      }

      // Update the booking immediately using the returned booking.
      if (data.booking) {
        setBookings((current) =>
          current.map((booking) =>
            booking._id === bookingId ? data.booking : booking
          )
        );
      } else {
        await fetchBookings();
      }

      setSuccess(data.message || `Booking ${status} successfully.`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionId("");
    }
  };

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "all" || booking.status === activeFilter;

      const matchesSearch = [
        booking.farmer?.name,
        booking.farmer?.email,
        booking.farmer?.phone,
        booking.service?.title,
        booking.service?.category,
        booking.service?.location,
        booking.message,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  const counts = useMemo(() => {
    const result = { all: bookings.length };

    FILTERS.slice(1).forEach((status) => {
      result[status] = bookings.filter(
        (booking) => booking.status === status
      ).length;
    });

    return result;
  }, [bookings]);

  return (
    <div className="provider-bookings-page">
      <ProviderSidebar />

      <div className="provider-bookings-main">
        <ProviderNavbar />

        <main className="provider-bookings-content">
          <section className="provider-bookings-heading">
            <div>
              <span className="provider-bookings-eyebrow">
                PROVIDER WORKSPACE
              </span>
              <h1>Booking Requests</h1>
              <p>
                Review farmer requests and manage your service bookings.
              </p>
            </div>

            <button
              type="button"
              className="pb-refresh-button"
              onClick={fetchBookings}
              disabled={loading || Boolean(actionId)}
            >
              <span aria-hidden="true">↻</span>
              Refresh
            </button>
          </section>

          <section className="pb-stat-grid">
            <article className="pb-stat-card pb-stat-total">
              <span className="pb-stat-icon">▤</span>
              <div>
                <p>Total bookings</p>
                <h2>{counts.all}</h2>
              </div>
            </article>

            <article className="pb-stat-card pb-stat-pending">
              <span className="pb-stat-icon">◷</span>
              <div>
                <p>Pending requests</p>
                <h2>{counts.pending || 0}</h2>
              </div>
            </article>

            <article className="pb-stat-card pb-stat-accepted">
              <span className="pb-stat-icon">✓</span>
              <div>
                <p>Accepted</p>
                <h2>{counts.accepted || 0}</h2>
              </div>
            </article>

            <article className="pb-stat-card pb-stat-completed">
              <span className="pb-stat-icon">★</span>
              <div>
                <p>Completed</p>
                <h2>{counts.completed || 0}</h2>
              </div>
            </article>
          </section>

          {error && (
            <div className="pb-alert pb-alert-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")}>
                ×
              </button>
            </div>
          )}

          {success && (
            <div className="pb-alert pb-alert-success" role="status">
              <span>{success}</span>
              <button type="button" onClick={() => setSuccess("")}>
                ×
              </button>
            </div>
          )}

          <section className="pb-bookings-panel">
            <div className="pb-panel-heading">
              <div>
                <h2>Your Bookings</h2>
                <p>Track and respond to incoming service requests.</p>
              </div>

              <div className="pb-search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search farmer or service..."
                  aria-label="Search bookings"
                />
              </div>
            </div>

            <div className="pb-filter-list" aria-label="Filter bookings">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={
                    activeFilter === filter
                      ? "pb-filter-button active"
                      : "pb-filter-button"
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  <span>{counts[filter] || 0}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="pb-state-message">
                <span className="pb-loader" />
                <p>Loading your bookings...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="pb-state-message pb-empty-state">
                <div className="pb-empty-icon">▤</div>
                <h3>No bookings found</h3>
                <p>
                  {bookings.length === 0
                    ? "Farmer booking requests will appear here when they are submitted."
                    : "Try another status filter or search term."}
                </p>
                {(activeFilter !== "all" || search) && (
                  <button
                    type="button"
                    className="pb-clear-button"
                    onClick={() => {
                      setActiveFilter("all");
                      setSearch("");
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="pb-booking-list">
                {filteredBookings.map((booking) => {
                  const farmer = booking.farmer || {};
                  const service = booking.service || {};
                  const status = booking.status || "pending";
                  const isBusy = actionId === booking._id;

                  return (
                    <article
                      className="pb-booking-card"
                      key={booking._id}
                    >
                      <div className="pb-booking-top">
                        <div className="pb-service-heading">
                          <div className="pb-service-icon">
                            {service.category === "labour" ? "♟" : "⚙"}
                          </div>

                          <div>
                            <h3>{service.title || "Service booking"}</h3>
                            <p>
                              {service.category
                                ? service.category.charAt(0).toUpperCase() +
                                  service.category.slice(1)
                                : "Service"}
                              {service.location
                                ? ` · ${service.location}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`pb-status-badge status-${status}`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="pb-booking-details">
                        <div className="pb-detail-item">
                          <span className="pb-detail-label">
                            FARMER
                          </span>
                          <strong>{farmer.name || "Unknown farmer"}</strong>
                          <span>{farmer.email || "No email provided"}</span>
                          {farmer.phone && <span>{farmer.phone}</span>}
                          {farmer.location && (
                            <span>{farmer.location}</span>
                          )}
                        </div>

                        <div className="pb-detail-item">
                          <span className="pb-detail-label">
                            REQUESTED DATE
                          </span>
                          <strong>{formatDate(booking.requestedDate)}</strong>
                          <span>
                            Duration: {booking.duration || 1}{" "}
                            {service.priceUnit === "hour"
                              ? "hour(s)"
                              : service.priceUnit === "day"
                              ? "day(s)"
                              : "unit(s)"}
                          </span>
                        </div>

                        <div className="pb-detail-item pb-price-detail">
                          <span className="pb-detail-label">
                            BOOKING AMOUNT
                          </span>
                          <strong>{formatCurrency(booking.totalPrice)}</strong>
                          <span>
                            {service.priceUnit
                              ? `Rate unit: ${service.priceUnit}`
                              : "Service rate"}
                          </span>
                        </div>
                      </div>

                      {booking.message && (
                        <div className="pb-farmer-message">
                          <strong>Farmer's message</strong>
                          <p>{booking.message}</p>
                        </div>
                      )}

                      <div className="pb-booking-footer">
                        <span className="pb-booking-created">
                          Requested on {formatDate(booking.createdAt)}
                        </span>

                        <div className="pb-booking-actions">
                          {status === "pending" && (
                            <>
                              <button
                                type="button"
                                className="pb-action-button pb-reject-button"
                                disabled={Boolean(actionId)}
                                onClick={() =>
                                  updateStatus(booking._id, "rejected")
                                }
                              >
                                {isBusy ? "Please wait..." : "Reject"}
                              </button>

                              <button
                                type="button"
                                className="pb-action-button pb-accept-button"
                                disabled={Boolean(actionId)}
                                onClick={() =>
                                  updateStatus(booking._id, "accepted")
                                }
                              >
                                {isBusy ? "Please wait..." : "Accept request"}
                              </button>
                            </>
                          )}

                          {status === "accepted" && (
                            <button
                              type="button"
                              className="pb-action-button pb-complete-button"
                              disabled={Boolean(actionId)}
                              onClick={() =>
                                updateStatus(booking._id, "completed")
                              }
                            >
                              {isBusy ? "Please wait..." : "Mark completed"}
                            </button>
                          )}

                          {status === "completed" && (
                            <span className="pb-final-label">
                              ✓ Service completed
                            </span>
                          )}

                          {status === "rejected" && (
                            <span className="pb-final-label pb-rejected-label">
                              Request rejected
                            </span>
                          )}

                          {status === "cancelled" && (
                            <span className="pb-final-label">
                              Booking cancelled by farmer
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default ProviderBookings;
