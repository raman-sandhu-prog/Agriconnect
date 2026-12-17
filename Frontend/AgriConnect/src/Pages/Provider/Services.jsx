
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTractor,
  FaUsers,
  FaTimes,
  FaSave,
  FaSync,
} from "react-icons/fa";

import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./Services.css";

const API_URL = "http://localhost:5000/api";

const emptyForm = {
  title: "",
  category: "equipment",
  description: "",
  price: "",
  priceUnit: "hour",
  location: "",
  image: "",
  isAvailable: true,
};

function Services() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const apiRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "The request could not be completed.");
    }

    return data;
  };

  const loadServices = async () => {
    setLoading(true);
    setError("");

    if (!token) {
      setError("Please log in to manage your services.");
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest("/services/mine");
      setServices(Array.isArray(data.services) ? data.services : []);
    } catch (err) {
      setError(err.message || "Failed to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
    // Load once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setForm({
      title: service.title || "",
      category: service.category || "equipment",
      description: service.description || "",
      price: String(service.price ?? ""),
      priceUnit: service.priceUnit || "hour",
      location: service.location || "",
      image: service.image || "",
      isAvailable: service.isAvailable ?? true,
    });

    setEditingId(service._id);
    setMessage("");
    setError("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        image: form.image.trim(),
        price: Number(form.price),
      };

      if (!payload.title || !payload.description || !payload.location) {
        throw new Error("Please complete all required fields.");
      }

      if (payload.price < 0 || !Number.isFinite(payload.price)) {
        throw new Error("Please enter a valid price.");
      }

      const endpoint = editingId
        ? `/services/${editingId}`
        : "/services";

      const data = await apiRequest(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      if (data.service) {
        setServices((previous) => {
          if (editingId) {
            return previous.map((item) =>
              item._id === editingId ? data.service : item
            );
          }

          return [data.service, ...previous];
        });
      } else {
        await loadServices();
      }

      setMessage(data.message || (editingId
        ? "Service updated successfully."
        : "Service added successfully."));

      closeForm();
    } catch (err) {
      setError(err.message || "Unable to save the service.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const data = await apiRequest(`/services/${service._id}`, {
        method: "DELETE",
      });

      setServices((previous) =>
        previous.filter((item) => item._id !== service._id)
      );

      setMessage(data.message || "Service deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete this service.");
    }
  };

  return (
    <div className="provider-dashboard provider-services-page">
      <ProviderSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="provider-main">
        <ProviderNavbar
          onMenuClick={() => setSidebarOpen((previous) => !previous)}
        />

        <div className="provider-content">
          <section className="provider-services-heading">
            <div>
              <span className="provider-services-eyebrow">
                SERVICE MANAGEMENT
              </span>
              <h1>My Services</h1>
              <p>
                Manage your equipment rentals and agricultural labour
                services from one place.
              </p>
            </div>

            <button
              type="button"
              className="provider-btn"
              onClick={openAddForm}
            >
              <FaPlus /> Add Service
            </button>
          </section>

          {error && (
            <div className="provider-services-alert error" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="provider-services-alert success" role="status">
              {message}
            </div>
          )}

          {showForm && (
            <section className="provider-panel provider-service-form-panel">
              <div className="provider-panel-header">
                <h2>{editingId ? "Edit Service" : "Add New Service"}</h2>

                <button
                  type="button"
                  className="provider-icon-button"
                  onClick={closeForm}
                  aria-label="Close form"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="provider-form-grid">
                  <div className="provider-form-group">
                    <label htmlFor="title">Service title *</label>
                    <input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Tractor rental"
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="provider-form-group">
                    <label htmlFor="category">Service category *</label>
                    <select
                      id="category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="equipment">Equipment</option>
                      <option value="labour">Labour</option>
                    </select>
                  </div>

                  <div className="provider-form-group">
                    <label htmlFor="price">Price (₹) *</label>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                      required
                    />
                  </div>

                  <div className="provider-form-group">
                    <label htmlFor="priceUnit">Price unit *</label>
                    <select
                      id="priceUnit"
                      name="priceUnit"
                      value={form.priceUnit}
                      onChange={handleChange}
                      required
                    >
                      <option value="hour">Per hour</option>
                      <option value="day">Per day</option>
                      <option value="job">Per job</option>
                    </select>
                  </div>

                  <div className="provider-form-group provider-form-full">
                    <label htmlFor="location">Location *</label>
                    <input
                      id="location"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="Village, town or district"
                      required
                    />
                  </div>

                  <div className="provider-form-group provider-form-full">
                    <label htmlFor="description">Description *</label>
                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Describe your service and what is included"
                      rows={4}
                      required
                    />
                  </div>

                  <div className="provider-form-group provider-form-full">
                    <label htmlFor="image">Image URL (optional)</label>
                    <input
                      id="image"
                      name="image"
                      type="url"
                      value={form.image}
                      onChange={handleChange}
                      placeholder="https://example.com/service-image.jpg"
                    />
                    <small>
                      Enter a publicly accessible image URL. File uploads
                      are not configured in this form.
                    </small>
                  </div>

                  <div className="provider-form-group provider-form-full">
                    <label className="provider-availability-label">
                      <input
                        type="checkbox"
                        name="isAvailable"
                        checked={form.isAvailable}
                        onChange={handleChange}
                      />
                      This service is currently available
                    </label>
                  </div>
                </div>

                <div className="provider-form-actions">
                  <button
                    type="button"
                    className="provider-btn provider-btn-outline"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="provider-btn"
                    disabled={saving}
                  >
                    <FaSave />
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Service"
                        : "Save Service"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="provider-services-summary">
            <div>
              <span className="provider-services-summary-icon">
                <FaTractor />
              </span>
              <div>
                <strong>{services.length}</strong>
                <span>Total services</span>
              </div>
            </div>

            <div>
              <span className="provider-services-summary-icon">
                <FaUsers />
              </span>
              <div>
                <strong>
                  {services.filter((service) => service.isAvailable).length}
                </strong>
                <span>Available services</span>
              </div>
            </div>
          </section>

          <section className="provider-panel">
            <div className="provider-panel-header">
              <h2>Your Listings</h2>

              <button
                type="button"
                className="provider-refresh-button"
                onClick={loadServices}
                disabled={loading}
              >
                <FaSync /> {loading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {loading ? (
              <div className="provider-empty-state">
                Loading your services...
              </div>
            ) : services.length === 0 ? (
              <div className="provider-empty-state">
                <FaTractor size={36} />
                <h3>No services listed yet</h3>
                <p>
                  Add your first equipment or labour service to get started.
                </p>
                <button
                  type="button"
                  className="provider-btn"
                  onClick={openAddForm}
                  style={{ marginTop: "16px" }}
                >
                  <FaPlus /> Add Your First Service
                </button>
              </div>
            ) : (
              <div className="provider-services-grid">
                {services.map((service) => (
                  <article
                    className="provider-service-card"
                    key={service._id}
                  >
                    <div className="provider-service-image">
                      {service.image ? (
                        <img
                          src={service.image}
                          alt={service.title}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : service.category === "equipment" ? (
                        <FaTractor />
                      ) : (
                        <FaUsers />
                      )}
                    </div>

                    <div className="provider-service-details">
                      <div className="provider-service-card-heading">
                        <span className="provider-service-category">
                          {service.category}
                        </span>

                        <span
                          className={`provider-status ${
                            service.isAvailable ? "active" : "inactive"
                          }`}
                        >
                          {service.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <h3>{service.title}</h3>

                      <p className="provider-service-description">
                        {service.description}
                      </p>

                      <p className="provider-service-location">
                        <strong>Location:</strong>{" "}
                        {service.location || "Not specified"}
                      </p>

                      <div className="provider-service-card-bottom">
                        <span className="provider-service-price">
                          ₹{Number(service.price).toLocaleString("en-IN")}
                          <small> / {service.priceUnit}</small>
                        </span>
                      </div>

                      <div className="provider-service-actions">
                        <button
                          type="button"
                          className="provider-service-edit"
                          onClick={() => openEditForm(service)}
                        >
                          <FaEdit /> Edit
                        </button>

                        <button
                          type="button"
                          className="provider-service-delete"
                          onClick={() => handleDelete(service)}
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Services;
