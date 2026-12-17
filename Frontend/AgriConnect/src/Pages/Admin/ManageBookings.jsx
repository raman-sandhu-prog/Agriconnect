import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../Components/Admin/AdminSidebar";
import { apiRequest } from "../../services/api";
import "./ManageBookings.css";

function getBookingStatus(booking) {
  return String(
    booking.status || booking.bookingStatus || "pending"
  ).toLowerCase();
}

function getPersonName(person) {
  if (!person) return "—";
  if (typeof person === "string") return person;
  return person.name || person.fullName || person.email || person._id || "—";
}

function getServiceName(service) {
  if (!service) return "—";
  if (typeof service === "string") return service;
  return service.name || service.title || service.serviceName || "—";
}

function getBookingAmount(booking) {
  const amount =
    booking.totalPrice ??
    booking.totalAmount ??
    booking.amount ??
    booking.price ??
    booking.cost;

  if (amount === undefined || amount === null || amount === "") {
    return null;
  }

  const numericAmount = Number(amount);
  return Number.isFinite(numericAmount) ? numericAmount : null;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  return status
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getBookingId(booking) {
  const id = booking._id || booking.id || booking.bookingId;
  return id ? String(id) : "—";
}

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        setLoading(true);
        setError("");

        // Existing backend endpoint: GET /api/bookings
        const response = await apiRequest("/bookings");

        const list = Array.isArray(response)
          ? response
          : response.bookings ||
            response.data?.bookings ||
            response.data ||
            response.results ||
            [];

        if (!Array.isArray(list)) {
          throw new Error("The server returned an unexpected bookings format.");
        }

        if (active) setBookings(list);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load bookings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, []);

  const statuses = useMemo(() => {
    return [...new Set(bookings.map(getBookingStatus))].sort();
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const farmer = getPersonName(
        booking.farmer || booking.user || booking.customer
      );
      const provider = getPersonName(
        booking.provider || booking.owner || booking.equipmentOwner
      );
      const service = getServiceName(
        booking.service || booking.equipment || booking.listing
      );
      const id = getBookingId(booking);
      const status = getBookingStatus(booking);

      const matchesSearch =
        !query ||
        [id, farmer, provider, service, status].some((value) =>
          String(value).toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const pendingCount = bookings.filter((booking) =>
    ["pending", "requested", "awaiting approval"].includes(
      getBookingStatus(booking)
    )
  ).length;

  const confirmedCount = bookings.filter((booking) =>
    ["confirmed", "approved", "accepted"].includes(
      getBookingStatus(booking)
    )
  ).length;

  const completedCount = bookings.filter((booking) =>
    ["completed", "complete"].includes(getBookingStatus(booking))
  ).length;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-page manage-bookings-page">
        <header className="bookings-header">
          <div>
            <span className="bookings-eyebrow">ADMINISTRATION</span>
            <h1>Manage Bookings</h1>
            <p>View and track service bookings across AgriConnect.</p>
          </div>

          <button
            type="button"
            className="bookings-refresh-btn"
            onClick={() => window.location.reload()}
          >
            ↻ Refresh
          </button>
        </header>

        {error && (
          <div className="bookings-error" role="alert">
            <strong>Could not load bookings.</strong>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        )}

        <section className="bookings-stats">
          <article className="booking-stat-card">
            <div className="booking-stat-icon total">▤</div>
            <div>
              <p>Total Bookings</p>
              <h2>{bookings.length}</h2>
            </div>
          </article>

          <article className="booking-stat-card">
            <div className="booking-stat-icon pending">◷</div>
            <div>
              <p>Pending</p>
              <h2>{pendingCount}</h2>
            </div>
          </article>

          <article className="booking-stat-card">
            <div className="booking-stat-icon confirmed">✓</div>
            <div>
              <p>Confirmed</p>
              <h2>{confirmedCount}</h2>
            </div>
          </article>

          <article className="booking-stat-card">
            <div className="booking-stat-icon completed">★</div>
            <div>
              <p>Completed</p>
              <h2>{completedCount}</h2>
            </div>
          </article>
        </section>

        <section className="bookings-table-card">
          <div className="bookings-table-heading">
            <div>
              <h2>All Bookings</h2>
              <p>Search and filter booking records.</p>
            </div>
            <span className="booking-record-count">
              {filteredBookings.length} record
              {filteredBookings.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="bookings-toolbar">
            <div className="bookings-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search farmer, service, provider or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search bookings"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter bookings by status"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="bookings-state">
              <span className="bookings-spinner" />
              <p>Loading bookings...</p>
            </div>
          ) : error ? (
            <div className="bookings-state">
              <p>Check your backend connection and try again.</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="bookings-state">
              <div className="bookings-empty-icon">▤</div>
              <h3>No bookings found</h3>
              <p>
                {bookings.length === 0
                  ? "Bookings will appear here when users make requests."
                  : "Try changing your search or status filter."}
              </p>
              {(search || statusFilter !== "all") && (
                <button
                  type="button"
                  className="bookings-clear-btn"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="bookings-table-wrap">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Farmer</th>
                    <th>Service / Equipment</th>
                    <th>Provider</th>
                    <th>Booking Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking, index) => {
                    const status = getBookingStatus(booking);
                    const farmer = getPersonName(
                      booking.farmer || booking.user || booking.customer
                    );
                    const provider = getPersonName(
                      booking.provider ||
                        booking.owner ||
                        booking.equipmentOwner
                    );
                    const service = getServiceName(
                      booking.service ||
                        booking.equipment ||
                        booking.listing
                    );
                    const amount = getBookingAmount(booking);
                    const id = getBookingId(booking);
                    const bookingDate =
                      booking.bookingDate ||
                      booking.startDate ||
                      booking.date ||
                      booking.createdAt;

                    return (
                      <tr key={id === "—" ? `booking-${index}` : id}>
                        <td>
                          <span className="booking-id">
                            {id === "—" ? "—" : `#${id.slice(-8)}`}
                          </span>
                        </td>
                        <td>{farmer}</td>
                        <td>
                          <span className="booking-service-name">
                            {service}
                          </span>
                        </td>
                        <td>{provider}</td>
                        <td>{formatDate(bookingDate)}</td>
                        <td className="booking-amount">
                          {amount === null
                            ? "—"
                            : `₹${amount.toLocaleString("en-IN")}`}
                        </td>
                        <td>
                          <span
                            className={`booking-status status-${status.replace(
                              /[^a-z0-9]+/g,
                              "-"
                            )}`}
                          >
                            {formatStatus(status)}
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
      </main>
    </div>
  );
}
