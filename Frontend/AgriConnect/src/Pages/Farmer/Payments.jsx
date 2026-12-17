import { useCallback, useEffect, useState } from "react";
import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import "./farmerPayments.css";

const API = "http://localhost:5000/api";

function FarmerPayments() {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [currentPayment, setCurrentPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const token = localStorage.getItem("token");

  const request = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed.");
      }

      return data;
    },
    [token]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [bookingData, paymentData] = await Promise.all([
        request("/bookings/mine"),
        request("/payments/mine"),
      ]);

      const bookingList = Array.isArray(bookingData)
        ? bookingData
        : bookingData.bookings || [];

      const paymentList = Array.isArray(paymentData)
        ? paymentData
        : paymentData.payments || [];

      setBookings(bookingList);
      setPayments(paymentList);
    } catch (err) {
      setError(err.message || "Unable to load your payment information.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (!token) {
      setError("Please log in to view your payments.");
      setLoading(false);
      return;
    }

    loadData();
  }, [token, loadData]);

  const paidBookingIds = new Set(
    payments
      .filter((payment) => payment.paymentStatus === "paid")
      .map((payment) => {
        const booking = payment.booking;
        return typeof booking === "string" ? booking : booking?._id;
      })
  );

  const eligibleBookings = bookings.filter(
    (booking) =>
      booking.status === "accepted" &&
      !paidBookingIds.has(booking._id)
  );

  const selected = eligibleBookings.find(
    (booking) => booking._id === selectedBooking
  );

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleDateString("en-IN");
  };

  const startPayment = async () => {
    if (!selected) {
      setError("Please select an accepted booking first.");
      return;
    }

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const data = await request("/payments/create", {
        method: "POST",
        body: JSON.stringify({
          bookingId: selected._id,
          paymentMethod,
        }),
      });

      setCurrentPayment(data.payment);
    } catch (err) {
      setError(err.message || "Unable to start demo payment.");
    } finally {
      setProcessing(false);
    }
  };

  const completeDemoPayment = async (simulateStatus) => {
    if (!currentPayment) return;

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const data = await request("/payments/confirm", {
        method: "POST",
        body: JSON.stringify({
          paymentId: currentPayment._id,
          simulateStatus,
        }),
      });

      setMessage(data.message);
      setCurrentPayment(null);
      setSelectedBooking("");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to complete demo payment.");
    } finally {
      setProcessing(false);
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
          title="Payments"
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="farmer-payments-page">
          <header className="farmer-payments-header">
            <div>
              <span className="farmer-payments-eyebrow">
                AGRICONNECT WALLET
              </span>
              <h1>Payments</h1>
              <p>
                Manage your service payments and transaction history.
              </p>
            </div>

            <button
              type="button"
              className="farmer-payments-refresh"
              onClick={loadData}
              disabled={loading}
            >
              Refresh
            </button>
          </header>

          <div className="farmer-payments-demo-notice">
            <strong>Demo payment mode</strong>
            <span>
              This checkout simulates a payment. No real money is collected.
            </span>
          </div>

          {error && (
            <div className="farmer-payments-error" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="farmer-payments-success" role="status">
              {message}
            </div>
          )}

          <section className="farmer-payment-card">
            <div className="farmer-payment-card-heading">
              <div>
                <h2>Pay for a Booking</h2>
                <p>Only accepted and unpaid bookings are shown here.</p>
              </div>
              <span className="farmer-payment-icon">₹</span>
            </div>

            {loading ? (
              <p className="farmer-payments-empty">
                Loading your bookings...
              </p>
            ) : eligibleBookings.length === 0 ? (
              <div className="farmer-payments-empty">
                <span>✓</span>
                <h3>No payment due</h3>
                <p>
                  You have no accepted unpaid bookings. Once a provider
                  accepts your request, it can appear here.
                </p>
              </div>
            ) : (
              <>
                <label className="farmer-payment-label">
                  Select Booking
                  <select
                    value={selectedBooking}
                    onChange={(event) =>
                      setSelectedBooking(event.target.value)
                    }
                  >
                    <option value="">Choose a booking</option>
                    {eligibleBookings.map((booking) => (
                      <option key={booking._id} value={booking._id}>
                        {(booking.service?.title || "AgriConnect service") +
                          " — " +
                          formatMoney(booking.totalPrice)}
                      </option>
                    ))}
                  </select>
                </label>

                {selected && (
                  <div className="farmer-payment-summary">
                    <div>
                      <span>Service</span>
                      <strong>
                        {selected.service?.title || "Service booking"}
                      </strong>
                    </div>
                    <div>
                      <span>Provider</span>
                      <strong>
                        {selected.provider?.name || "Service provider"}
                      </strong>
                    </div>
                    <div>
                      <span>Requested date</span>
                      <strong>{formatDate(selected.requestedDate)}</strong>
                    </div>
                    <div>
                      <span>Booking status</span>
                      <strong className="farmer-payment-accepted">
                        Accepted
                      </strong>
                    </div>
                    <div className="farmer-payment-total">
                      <span>Demo payment amount</span>
                      <strong>{formatMoney(selected.totalPrice)}</strong>
                    </div>
                  </div>
                )}

                <label className="farmer-payment-label">
                  Demo Payment Method
                  <select
                    value={paymentMethod}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  >
                    <option value="UPI">UPI (Demo)</option>
                    <option value="Card">
                      Debit / Credit Card (Demo)
                    </option>
                    <option value="Net Banking">
                      Net Banking (Demo)
                    </option>
                    <option value="Wallet">Wallet (Demo)</option>
                  </select>
                </label>

                <button
                  type="button"
                  className="farmer-payment-pay-button"
                  onClick={startPayment}
                  disabled={!selected || processing}
                >
                  {processing
                    ? "Please wait..."
                    : "Continue to Demo Checkout"}
                </button>
              </>
            )}
          </section>

          <section className="farmer-payment-card">
            <div className="farmer-payment-card-heading">
              <div>
                <h2>Payment History</h2>
                <p>Your recorded demo transactions.</p>
              </div>
            </div>

            {loading ? (
              <p className="farmer-payments-empty">
                Loading history...
              </p>
            ) : payments.length === 0 ? (
              <p className="farmer-payments-empty">
                No payment transactions yet.
              </p>
            ) : (
              <div className="farmer-payments-table-wrap">
                <table className="farmer-payments-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment._id}>
                        <td>
                          {payment.booking?.service?.title || "Booking"}
                        </td>
                        <td>{formatMoney(payment.amount)}</td>
                        <td>{payment.paymentMethod}</td>
                        <td>{formatDate(payment.createdAt)}</td>
                        <td>
                          <span
                            className={`farmer-payment-status status-${payment.paymentStatus}`}
                          >
                            {payment.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {currentPayment && (
            <div className="farmer-demo-modal-backdrop">
              <section
                className="farmer-demo-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="farmer-demo-title"
              >
                <div className="farmer-demo-brand">
                  <span className="farmer-demo-brand-icon">R</span>
                  <span>Razorpay-style Demo Checkout</span>
                </div>

                <h2 id="farmer-demo-title">
                  Complete Demo Payment
                </h2>
                <p className="farmer-demo-subtitle">
                  This is a visual simulation, not the real Razorpay gateway.
                </p>

                <div className="farmer-demo-amount">
                  {formatMoney(currentPayment.amount)}
                </div>

                <div className="farmer-demo-detail">
                  <span>Payment method</span>
                  <strong>{currentPayment.paymentMethod}</strong>
                </div>

                <div className="farmer-demo-detail">
                  <span>Transaction mode</span>
                  <strong>Test simulation only</strong>
                </div>

                <button
                  type="button"
                  className="farmer-demo-success-button"
                  disabled={processing}
                  onClick={() => completeDemoPayment("paid")}
                >
                  {processing
                    ? "Processing..."
                    : "Simulate Successful Payment"}
                </button>

                <button
                  type="button"
                  className="farmer-demo-failure-button"
                  disabled={processing}
                  onClick={() => completeDemoPayment("failed")}
                >
                  Simulate Failed Payment
                </button>

                <button
                  type="button"
                  className="farmer-demo-cancel-button"
                  disabled={processing}
                  onClick={() => setCurrentPayment(null)}
                >
                  Cancel
                </button>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default FarmerPayments;