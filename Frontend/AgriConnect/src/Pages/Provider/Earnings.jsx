
import { useCallback, useEffect, useMemo, useState } from "react";
import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./Earnings.css";

const PAYMENTS_API_URL =
  "http://localhost:5000/api/payments/provider/earnings";

const BOOKINGS_API_URL =
  "http://localhost:5000/api/bookings/provider";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? "—"
    : parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

function ProviderEarnings() {
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("all");

  const fetchEarnings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your earnings.");
      }

      const requestOptions = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [paymentsResponse, bookingsResponse] = await Promise.all([
        fetch(PAYMENTS_API_URL, requestOptions),
        fetch(BOOKINGS_API_URL, requestOptions),
      ]);

      const [paymentsData, bookingsData] = await Promise.all([
        paymentsResponse.json(),
        bookingsResponse.json(),
      ]);

      if (!paymentsResponse.ok) {
        throw new Error(
          paymentsData.message || "Unable to load payment history."
        );
      }

      if (!bookingsResponse.ok) {
        throw new Error(
          bookingsData.message || "Unable to load booking requests."
        );
      }

      setPayments(
        Array.isArray(paymentsData.payments) ? paymentsData.payments : []
      );

      setBookings(
        Array.isArray(bookingsData.bookings) ? bookingsData.bookings : []
      );
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
      setPayments([]);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  // The backend earnings endpoint returns successful payments only.
  const periodPayments = useMemo(() => {
    const now = new Date();

    return payments.filter((payment) => {
      if (period === "all") return true;

      const paymentDate = new Date(
        payment.paidAt || payment.updatedAt || payment.createdAt
      );

      if (Number.isNaN(paymentDate.getTime())) return false;

      if (period === "month") {
        return (
          paymentDate.getMonth() === now.getMonth() &&
          paymentDate.getFullYear() === now.getFullYear()
        );
      }

      if (period === "year") {
        return paymentDate.getFullYear() === now.getFullYear();
      }

      return true;
    });
  }, [payments, period]);

  const totalEarnings = useMemo(
    () =>
      periodPayments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      ),
    [periodPayments]
  );

  const allTimeEarnings = useMemo(
    () =>
      payments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      ),
    [payments]
  );

  const pendingRequests = useMemo(
    () => bookings.filter((booking) => booking.status === "pending").length,
    [bookings]
  );

  const acceptedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "accepted").length,
    [bookings]
  );

  const sortedPayments = useMemo(
    () =>
      [...periodPayments].sort(
        (a, b) =>
          new Date(b.paidAt || b.updatedAt || b.createdAt).getTime() -
          new Date(a.paidAt || a.updatedAt || a.createdAt).getTime()
      ),
    [periodPayments]
  );

  return (
    <div className="provider-earnings-page">
      <ProviderSidebar />

      <div className="provider-earnings-main">
        <ProviderNavbar />

        <main className="provider-earnings-content">
          <section className="pe-heading">
            <div>
              <span className="pe-eyebrow">PROVIDER WORKSPACE</span>
              <h1>Earnings</h1>
              <p>
                Track your successful payments and service revenue.
              </p>
            </div>

            <button
              className="pe-refresh-button"
              type="button"
              onClick={fetchEarnings}
              disabled={loading}
            >
              ↻ {loading ? "Refreshing..." : "Refresh"}
            </button>
          </section>

          {error && (
            <div className="pe-alert" role="alert">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <section className="pe-summary-grid">
            <article className="pe-summary-card pe-primary-card">
              <div className="pe-summary-top">
                <span>Total earnings</span>
                <span className="pe-summary-icon">₹</span>
              </div>

              <h2>{loading ? "…" : formatCurrency(totalEarnings)}</h2>

              <p>
                {period === "all"
                  ? "From all successful payments"
                  : period === "month"
                  ? "Payments received this month"
                  : "Payments received this year"}
              </p>
            </article>

            <article className="pe-summary-card">
              <div className="pe-summary-top">
                <span>All-time earnings</span>
                <span className="pe-summary-icon">↗</span>
              </div>

              <h2>{loading ? "…" : formatCurrency(allTimeEarnings)}</h2>
              <p>All successful payments</p>
            </article>

            <article className="pe-summary-card">
              <div className="pe-summary-top">
                <span>Successful payments</span>
                <span className="pe-summary-icon">✓</span>
              </div>

              <h2>{loading ? "…" : payments.length}</h2>
              <p>Payments marked as paid</p>
            </article>

            <article className="pe-summary-card">
              <div className="pe-summary-top">
                <span>Active requests</span>
                <span className="pe-summary-icon">◷</span>
              </div>

              <h2>
                {loading ? "…" : pendingRequests + acceptedBookings}
              </h2>

              <p>
                {pendingRequests} pending · {acceptedBookings} accepted
              </p>
            </article>
          </section>

          <section className="pe-transactions-panel">
            <div className="pe-panel-heading">
              <div>
                <h2>Successful Payments</h2>
                <p>
                  Transactions recorded as paid by the AgriConnect backend.
                </p>
              </div>

              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label="Filter earnings period"
                className="pe-period-select"
              >
                <option value="all">All time</option>
                <option value="month">This month</option>
                <option value="year">This year</option>
              </select>
            </div>

            {loading ? (
              <div className="pe-empty-state">
                <span className="pe-loader" />
                <p>Loading payment history...</p>
              </div>
            ) : periodPayments.length === 0 ? (
              <div className="pe-empty-state">
                <div className="pe-empty-icon">₹</div>
                <h3>No successful payments yet</h3>
                <p>
                  Payments recorded as successful for your services will
                  appear here.
                </p>
              </div>
            ) : (
              <div className="pe-table-wrapper">
                <table className="pe-table">
                  <thead>
                    <tr>
                      <th>Service / Farmer</th>
                      <th>Paid date</th>
                      <th>Payment method</th>
                      <th>Payment status</th>
                      <th className="pe-amount-column">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedPayments.map((payment) => {
                      const booking = payment.booking || {};
                      const service = booking.service || {};

                      return (
                        <tr key={payment._id}>
                          <td>
                            <div className="pe-service-cell">
                              <span className="pe-service-avatar">🌱</span>

                              <div>
                                <strong>
                                  {service.title || "Service booking"}
                                </strong>
                                <span>
                                  {payment.farmer?.name || "Farmer"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {formatDate(
                              payment.paidAt ||
                                payment.updatedAt ||
                                payment.createdAt
                            )}
                          </td>

                          <td>{payment.paymentMethod || "—"}</td>

                          <td>
                            <span className="pe-completed-badge">
                              ✓ Paid
                            </span>
                          </td>

                          <td className="pe-amount-column pe-amount">
                            {formatCurrency(payment.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="pe-panel-footer">
              <span>
                Showing {periodPayments.length} successful payment(s)
              </span>

              <span>
                Total: <strong>{formatCurrency(totalEarnings)}</strong>
              </span>
            </div>
          </section>

          <p className="pe-disclaimer">
            Earnings are calculated from payment records marked as paid.
            They represent recorded payment amounts, not verified bank
            deposits or provider payouts.
          </p>
        </main>
      </div>
    </div>
  );
}

export default ProviderEarnings;
