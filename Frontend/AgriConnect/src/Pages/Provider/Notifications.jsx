
import { useEffect, useState } from "react";
import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./providerNotifications.css";

const API_URL = "http://localhost:5000/api/bookings/provider";

function ProviderNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load notifications.");
        }

        const bookings = Array.isArray(data)
          ? data
          : data.bookings || [];

        const bookingNotifications = bookings.map((booking) => ({
          id: booking._id,
          title:
            booking.status === "pending"
              ? "New booking request"
              : booking.status === "accepted"
                ? "Booking accepted"
                : booking.status === "rejected"
                  ? "Booking rejected"
                  : booking.status === "completed"
                    ? "Booking completed"
                    : "Booking cancelled",
          description: `${booking.farmer?.name || "A farmer"} ${
            booking.status === "pending"
              ? "sent you a booking request."
              : `has a booking that is ${booking.status}.`
          }`,
          status: booking.status,
          date: booking.updatedAt || booking.createdAt,
        }));

        setNotifications(bookingNotifications);
      } catch (err) {
        setError(err.message || "Unable to load notifications.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

    return parsedDate.toLocaleString();
  };

  return (
    <div className="provider-notifications-layout">
      <ProviderSidebar />

      <main className="provider-notifications-main">
        <ProviderNavbar />

        <section className="provider-notifications-content">
          <div className="provider-notifications-heading">
            <span>STAY UPDATED</span>
            <h1>Notifications</h1>
            <p>Review your booking activity and recent updates.</p>
          </div>

          {error && (
            <div className="provider-notifications-error">{error}</div>
          )}

          {loading ? (
            <div className="provider-notifications-empty">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="provider-notifications-empty">
              <div className="provider-notifications-empty-icon">🔔</div>
              <h2>You're all caught up!</h2>
              <p>Booking updates will appear here when you receive bookings.</p>
            </div>
          ) : (
            <div className="provider-notifications-list">
              {notifications.map((notification) => (
                <article
                  className="provider-notification-card"
                  key={notification.id}
                >
                  <div className="provider-notification-icon">🔔</div>

                  <div className="provider-notification-details">
                    <h2>{notification.title}</h2>
                    <p>{notification.description}</p>
                    <time>{formatDate(notification.date)}</time>
                  </div>

                  <span
                    className={`provider-notification-status status-${notification.status}`}
                  >
                    {notification.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ProviderNotifications;
