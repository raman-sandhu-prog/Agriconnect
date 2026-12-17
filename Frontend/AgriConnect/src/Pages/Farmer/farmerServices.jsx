import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaSearch,
  FaTractor,
  FaUsers,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaSyncAlt,
  FaFilter,
} from "react-icons/fa";

import { getAvailableServices } from "../../services/farmerService";
import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import "./farmerServices.css";

const FarmerServices = () => {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const loadServices = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAvailableServices({
        search: search.trim(),
        location: location.trim(),
        category: category === "all" ? "" : category,
      });

      const items = Array.isArray(result)
        ? result
        : result?.services || result?.data || [];

      setServices(items);
    } catch (err) {
      setError(err.message || "Unable to load available services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [category]);

  const handleSearch = (event) => {
    event.preventDefault();
    loadServices();
  };

  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard">
        <FarmerNavbar
          title="Find Services"
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="farmer-services-content">
          <section className="farmer-services-hero">
            <div>
              <span className="farmer-services-eyebrow">
                AGRICULTURAL MARKETPLACE
              </span>

              <h1>Find the right service for your farm</h1>

              <p>
                Discover agricultural equipment and labour services
                available for your farming needs.
              </p>
            </div>

            <div className="farmer-services-hero-icon">
              <FaTractor />
            </div>
          </section>

          <section className="farmer-services-search-panel">
            <form onSubmit={handleSearch}>
              <div className="farmer-services-search-field">
                <FaSearch />
                <input
                  type="search"
                  placeholder="Search equipment or services..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="farmer-services-search-field">
                <FaMapMarkerAlt />
                <input
                  type="text"
                  placeholder="Enter your location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </div>

              <button type="submit" disabled={loading}>
                <FaSearch /> Search
              </button>
            </form>
          </section>

          <section className="farmer-services-listing">
            <div className="farmer-services-heading">
              <div>
                <h2>Available Services</h2>
                <p>Choose a service that suits your farming needs.</p>
              </div>

              <button
                type="button"
                className="farmer-services-refresh"
                onClick={loadServices}
                disabled={loading}
                aria-label="Refresh services"
              >
                <FaSyncAlt />
              </button>
            </div>

            <div className="farmer-services-filters">
              <FaFilter />

              {[
                { label: "All Services", value: "all" },
                { label: "Equipment", value: "equipment" },
                { label: "Labour", value: "labour" },
              ].map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={
                    category === item.value
                      ? "farmer-service-filter active"
                      : "farmer-service-filter"
                  }
                  onClick={() => setCategory(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="farmer-services-error" role="alert">
                <p>{error}</p>
                <button type="button" onClick={loadServices}>
                  Try Again
                </button>
              </div>
            )}

            {loading ? (
              <div className="farmer-services-message">
                <div className="farmer-services-spinner" />
                <p>Finding services for you...</p>
              </div>
            ) : !error && services.length === 0 ? (
              <div className="farmer-services-empty">
                <FaSearch />
                <h3>No services found</h3>
                <p>
                  Try another keyword, location, or service category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setLocation("");
                    setCategory("all");
                    loadServices();
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              !error && (
                <>
                  <p className="farmer-services-count">
                    {services.length} service
                    {services.length === 1 ? "" : "s"} found
                  </p>

                  <div className="farmer-services-grid">
                    {services.map((service) => (
                      <article
                        className="farmer-service-card"
                        key={service._id}
                      >
                        <div className="farmer-service-image">
                          {service.image ? (
                            <img
                              src={service.image}
                              alt={service.title || "Agricultural service"}
                              loading="lazy"
                            />
                          ) : (
                            <div className="farmer-service-placeholder">
                              {service.category === "labour" ? (
                                <FaUsers />
                              ) : (
                                <FaTractor />
                              )}
                            </div>
                          )}

                          <span className="farmer-service-category">
                            {service.category || "Service"}
                          </span>
                        </div>

                        <div className="farmer-service-card-body">
                          <h3>{service.title || "Agricultural Service"}</h3>

                          <p className="farmer-service-description">
                            {service.description ||
                              "Contact the provider for more information."}
                          </p>

                          <div className="farmer-service-location">
                            <FaMapMarkerAlt />
                            <span>{service.location || "Location not specified"}</span>
                          </div>

                          <div className="farmer-service-card-footer">
                            <div className="farmer-service-price">
                              <strong>
                                <FaRupeeSign />
                                {Number(service.price || 0).toLocaleString("en-IN")}
                              </strong>
                              <span> / {service.priceUnit || "job"}</span>
                            </div>

                            <Link
                              to={`/farmer/services/${service._id}`}
                              className="farmer-service-view-btn"
                            >
                              View Details
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default FarmerServices;