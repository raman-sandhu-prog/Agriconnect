
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../services/api";
import AdminSidebar from "../../Components/Admin/AdminSidebar";
import "./ManageServices.css";

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/services");

      const list = Array.isArray(data)
        ? data
        : data.services || data.data || [];

      setServices(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleAvailability(service) {
    const id = service._id || service.id;

    if (!id) {
      setError("This service does not have a valid ID.");
      return;
    }

    const nextAvailability = !service.isAvailable;

    try {
      setProcessingId(id);
      setError("");
      setNotice("");

      await apiRequest(`/admin/services/${id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: nextAvailability }),
      });

      setServices((current) =>
        current.map((item) =>
          (item._id || item.id) === id
            ? { ...item, isAvailable: nextAvailability }
            : item
        )
      );

      setNotice(
        nextAvailability
          ? "Service is now available."
          : "Service has been marked unavailable."
      );
    } catch (err) {
      setError(err.message || "Unable to update service availability.");
    } finally {
      setProcessingId(null);
    }
  }

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesSearch = [
        service.title,
        service.category,
        service.location,
        service.description,
        service.provider?.name,
        service.providerName,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesFilter =
        filter === "all" ||
        (filter === "available" && service.isAvailable === true) ||
        (filter === "unavailable" && service.isAvailable === false);

      return matchesSearch && matchesFilter;
    });
  }, [services, search, filter]);

  const availableCount = services.filter(
    (service) => service.isAvailable === true
  ).length;

  const unavailableCount = services.filter(
    (service) => service.isAvailable === false
  ).length;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-page ms-page">
        <header className="ms-header">
          <div>
            <span className="ms-eyebrow">ADMINISTRATION</span>
            <h1>Manage Services</h1>
            <p>
              Monitor agricultural services and manage their availability
              across AgriConnect.
            </p>
          </div>

          <button
            type="button"
            className="ms-refresh-btn"
            onClick={loadServices}
            disabled={loading}
          >
            ↻ {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        <section className="ms-welcome">
          <div>
            <span>AGRICULTURAL SERVICE MANAGEMENT</span>
            <h2>Manage services in one place 🌱</h2>
            <p>
              Review service listings and control which services are
              currently available to farmers.
            </p>
          </div>
          <div className="ms-welcome-icon">🚜</div>
        </section>

        {notice && (
          <div className="ms-alert ms-success" role="status">
            <span>✓ {notice}</span>
            <button type="button" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="ms-alert ms-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={loadServices}>
              Try Again
            </button>
          </div>
        )}

        <section className="ms-stats">
          <article className="ms-stat-card">
            <div className="ms-stat-icon ms-icon-blue">🛠️</div>
            <div>
              <p>Total Services</p>
              <h3>{services.length}</h3>
            </div>
          </article>

          <article className="ms-stat-card">
            <div className="ms-stat-icon ms-icon-green">✓</div>
            <div>
              <p>Available</p>
              <h3>{availableCount}</h3>
            </div>
          </article>

          <article className="ms-stat-card">
            <div className="ms-stat-icon ms-icon-orange">⏸</div>
            <div>
              <p>Unavailable</p>
              <h3>{unavailableCount}</h3>
            </div>
          </article>
        </section>

        <section className="ms-content">
          <div className="ms-content-heading">
            <div>
              <h2>All Services</h2>
              <p>Search, filter, and update service availability.</p>
            </div>
            <span className="ms-result-count">
              {filteredServices.length} results
            </span>
          </div>

          <div className="ms-toolbar">
            <div className="ms-search">
              <span>⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, category, location..."
              />
            </div>

            <select
              className="ms-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter services by availability"
            >
              <option value="all">All Services</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          {loading ? (
            <div className="ms-state">
              <div className="ms-spinner" />
              <p>Loading services...</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="ms-empty">
              <div className="ms-empty-icon">🛠️</div>
              <h3>
                {services.length === 0
                  ? "No services found"
                  : "No matching services"}
              </h3>
              <p>
                {services.length === 0
                  ? "Services added by providers will appear here."
                  : "Try changing your search or availability filter."}
              </p>
            </div>
          ) : (
            <div className="ms-table-wrapper">
              <table className="ms-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Category</th>
                    <th>Provider</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredServices.map((service) => {
                    const id = service._id || service.id;
                    const busy = processingId === id;

                    return (
                      <tr key={id}>
                        <td>
                          <div className="ms-service-cell">
                            {service.image ? (
                              <img
                                className="ms-service-image"
                                src={service.image}
                                alt={service.title || "Service"}
                              />
                            ) : (
                              <div className="ms-service-placeholder">
                                🌾
                              </div>
                            )}
                            <div>
                              <strong>
                                {service.title || "Untitled Service"}
                              </strong>
                              <span>
                                {(service.description || "").slice(0, 65)}
                                {(service.description || "").length > 65
                                  ? "..."
                                  : ""}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="ms-category">
                            {service.category || "General"}
                          </span>
                        </td>

                        <td>
                          {service.provider?.name ||
                            service.providerName ||
                            "Not specified"}
                        </td>

                        <td>{service.location || "Not specified"}</td>

                        <td>
                          <strong className="ms-price">
                            ₹{Number(service.price || 0).toLocaleString("en-IN")}
                          </strong>
                          <span className="ms-price-unit">
                            / {service.priceUnit || "service"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`ms-status ${
                              service.isAvailable
                                ? "ms-status-available"
                                : "ms-status-unavailable"
                            }`}
                          >
                            {service.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`ms-toggle-btn ${
                              service.isAvailable
                                ? "ms-disable-btn"
                                : "ms-enable-btn"
                            }`}
                            disabled={processingId !== null}
                            onClick={() => toggleAvailability(service)}
                          >
                            {busy
                              ? "Updating..."
                              : service.isAvailable
                                ? "Disable"
                                : "Enable"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="ms-footer">
          © {new Date().getFullYear()} AgriConnect Admin Panel
        </footer>
      </main>
    </div>
  );
}
