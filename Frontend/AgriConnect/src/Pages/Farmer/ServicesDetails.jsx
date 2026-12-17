
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaTractor,
  FaUsers,
  FaCheckCircle,
} from "react-icons/fa";

import {
  getServiceDetails,
  createBooking,
} from "../../services/farmerService";

import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import "./ServicesDetails.css";

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    requestedDate: "",
    duration: 1,
    notes: "",
  });

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    const loadService = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getServiceDetails(id);
        setService(result?.service || result?.data || result);
      } catch (err) {
        setError(err.message || "Unable to load service details.");
      } finally {
        setLoading(false);
      }
    };

    loadService();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "duration" ? Number(value) : value,
    }));
  };

  const handleBooking = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.requestedDate) {
      setError("Please select your requested service date.");
      return;
    }

    if (form.requestedDate < minDate) {
      setError("Please select today or a future date.");
      return;
    }

    if (!Number.isFinite(form.duration) || form.duration < 1) {
      setError("Duration must be at least 1.");
      return;
    }

    try {
      setSubmitting(true);

      await createBooking({
        serviceId: service._id,
        requestedDate: form.requestedDate,
        duration: form.duration,
        notes: form.notes.trim(),
      });

      setSuccess("Your booking request was submitted successfully.");
      setTimeout(() => navigate("/farmer/bookings"), 1200);
    } catch (err) {
      setError(err.message || "Unable to submit your booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="farmer-dashboard-layout">
        <FarmerSidebar
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
        />
        <main className="farmer-dashboard">
          <FarmerNavbar
            title="Service Details"
            onMenuClick={() => setMenuOpen((value) => !value)}
          />
          <div className="service-details-message">
            Loading service details...
          </div>
        </main>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="farmer-dashboard-layout">
        <FarmerSidebar
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
        />
        <main className="farmer-dashboard">
          <FarmerNavbar
            title="Service Details"
            onMenuClick={() => setMenuOpen((value) => !value)}
          />
          <div className="service-details-message">
            <p>{error}</p>
            <Link to="/farmer/services">Back to Services</Link>
          </div>
        </main>
      </div>
    );
  }

  if (!service) return null;

  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard">
        <FarmerNavbar
          title="Service Details"
          onMenuClick={() => setMenuOpen((value) => !value)}
        />

        <div className="service-details-content">
          <Link to="/farmer/services" className="service-back-link">
            <FaArrowLeft /> Back to Services
          </Link>

          <div className="service-details-grid">
            <section className="service-information">
              <div className="service-details-image">
                {service.image ? (
                  <img src={service.image} alt={service.title} />
                ) : (
                  <div className="service-details-placeholder">
                    {service.category === "labour" ? (
                      <FaUsers />
                    ) : (
                      <FaTractor />
                    )}
                  </div>
                )}
              </div>

              <span className="service-category-tag">
                {service.category || "Agricultural service"}
              </span>

              <h1>{service.title}</h1>

              <p className="service-description">
                {service.description || "No description provided."}
              </p>

              <div className="service-information-row">
                <FaMapMarkerAlt />
                <span>{service.location || "Location not specified"}</span>
              </div>

              <div className="service-information-row">
                <FaUsers />
                <span>
                  Provider: {service.provider?.name || "Service provider"}
                </span>
              </div>

              <div className="service-price-box">
                <span>Service price</span>
                <strong>
                  <FaRupeeSign />
                  {Number(service.price || 0).toLocaleString("en-IN")}
                  <small> / {service.priceUnit || "job"}</small>
                </strong>
              </div>
            </section>

            <section className="service-booking-panel">
              <h2>Request This Service</h2>
              <p>Complete the form to send your booking request.</p>

              {error && (
                <div className="service-form-error" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="service-form-success" role="status">
                  <FaCheckCircle /> {success}
                </div>
              )}

              <form onSubmit={handleBooking}>
                <label htmlFor="requestedDate">Requested Date</label>
                <div className="service-form-field">
                  <FaCalendarAlt />
                  <input
                    id="requestedDate"
                    type="date"
                    name="requestedDate"
                    min={minDate}
                    value={form.requestedDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <label htmlFor="duration">
                  Duration ({service.priceUnit || "units"})
                </label>
                <input
                  className="service-form-input"
                  id="duration"
                  type="number"
                  name="duration"
                  min="1"
                  step="1"
                  value={form.duration}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="notes">Additional Requirements</label>
                <textarea
                  className="service-form-input"
                  id="notes"
                  name="notes"
                  rows="4"
                  maxLength="500"
                  placeholder="Describe any special requirements..."
                  value={form.notes}
                  onChange={handleChange}
                />

                <div className="service-booking-total">
                  <span>Estimated total</span>
                  <strong>
                    ₹
                    {(
                      Number(service.price || 0) *
                      Number(form.duration || 0)
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>

                <button
                  type="submit"
                  className="service-booking-submit"
                  disabled={submitting || Boolean(success)}
                >
                  {submitting ? "Submitting..." : "Submit Booking Request"}
                </button>

                <small className="service-booking-disclaimer">
                  The final amount and availability should be confirmed
                  by the service provider.
                </small>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ServiceDetails;