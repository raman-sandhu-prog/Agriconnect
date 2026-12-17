
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import AdminSidebar from "../../Components/Admin/AdminSidebar";
import "./ProviderApprovals.css";

export default function ProviderApprovals() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetchProviders();
  }, []);

  async function fetchProviders() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/providers/pending");

      const list = Array.isArray(data)
        ? data
        : data.providers || data.users || data.data || [];

      if (!Array.isArray(list)) {
        throw new Error("Unexpected response from pending providers API.");
      }

      setProviders(list);
    } catch (err) {
      console.error("Fetch pending provider applications:", err);
      setError(err.message || "Unable to load pending provider applications.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(provider, action) {
    const providerId = provider._id || provider.id;

    if (!providerId) {
      setError("This application does not have a valid user ID.");
      return;
    }

    const actionLabel = action === "approve" ? "approve" : "reject";

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabel} ${provider.name || "this application"}?`
      )
    ) {
      return;
    }

    try {
      setProcessingId(providerId);
      setError("");
      setNotice("");

      await apiRequest(`/admin/providers/${providerId}/${action}`, {
        method: "PUT",
      });

      setProviders((current) =>
        current.filter((item) => (item._id || item.id) !== providerId)
      );

      setNotice(
        action === "approve"
          ? "Provider approved successfully."
          : "Provider application rejected successfully."
      );
    } catch (err) {
      console.error(`Unable to ${actionLabel} provider:`, err);
      setError(err.message || `Unable to ${actionLabel} this application.`);
    } finally {
      setProcessingId(null);
    }
  }

  const filteredProviders = providers.filter((provider) => {
    const query = search.toLowerCase().trim();

    return [
      provider.name,
      provider.email,
      provider.phone,
      provider.location,
      provider.providerRequestLocation,
      provider.providerServiceType,
      provider.providerRequestDescription,
    ].some((value) => String(value || "").toLowerCase().includes(query));
  });

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-page provider-approvals-page">
        <header className="pa-header">
          <div>
            <span className="pa-eyebrow">ADMINISTRATION</span>
            <h1>Provider Approvals</h1>
            <p>
              Review provider applications and manage access to AgriConnect
              services.
            </p>
          </div>

          <button
            type="button"
            className="pa-refresh-btn"
            onClick={fetchProviders}
            disabled={loading}
          >
            ↻ {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        <section className="pa-summary">
          <div className="pa-summary-icon">⏳</div>
          <div>
            <p>Pending Applications</p>
            <h2>{providers.length}</h2>
            <span>Applications awaiting review</span>
          </div>
        </section>

        {notice && (
          <div className="pa-alert pa-success" role="status">
            <span>✓ {notice}</span>
            <button type="button" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="pa-alert pa-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={fetchProviders}>
              Try Again
            </button>
          </div>
        )}

        <section className="pa-content">
          <div className="pa-content-heading">
            <div>
              <h2>Provider Applications</h2>
              <p>Review applicant details before making a decision.</p>
            </div>

            <span className="pa-count">
              {filteredProviders.length} applications
            </span>
          </div>

          <div className="pa-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by name, email, phone, service or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {loading ? (
            <div className="pa-state">
              <div className="pa-spinner" />
              <p>Loading provider applications...</p>
            </div>
          ) : filteredProviders.length === 0 ? (
            <div className="pa-empty">
              <div className="pa-empty-icon">
                {providers.length === 0 ? "✓" : "⌕"}
              </div>
              <h3>
                {providers.length === 0
                  ? "No pending applications"
                  : "No matching applications"}
              </h3>
              <p>
                {providers.length === 0
                  ? "Refresh the page. If applications are still missing, check the admin API query and response."
                  : "Try a different name, email, service type or location."}
              </p>
            </div>
          ) : (
            <div className="pa-table-wrapper">
              <table className="pa-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Contact</th>
                    <th>Requested Service</th>
                    <th>Location</th>
                    <th>Applied On</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProviders.map((provider) => {
                    const id = provider._id || provider.id;
                    const busy = processingId === id;

                    return (
                      <tr key={id}>
                        <td>
                          <div className="pa-provider">
                            <div className="pa-avatar">
                              {(provider.name || "P")
                                .trim()
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div>
                              <strong>{provider.name || "Unnamed applicant"}</strong>
                              <span>{provider.role || "farmer"}</span>
                            </div>
                          </div>

                          {provider.providerRequestDescription && (
                            <p className="pa-description">
                              {provider.providerRequestDescription}
                            </p>
                          )}
                        </td>

                        <td>
                          <div className="pa-contact">
                            <span>{provider.email || "No email"}</span>
                            <span>{provider.phone || "No phone"}</span>
                          </div>
                        </td>

                        <td>
                          {provider.providerServiceType || "Not specified"}
                        </td>

                        <td>
                          {provider.providerRequestLocation ||
                            provider.location ||
                            "Not provided"}
                        </td>

                        <td>
                          {provider.createdAt
                            ? new Date(provider.createdAt).toLocaleDateString("en-IN")
                            : "—"}
                        </td>

                        <td>
                          <span className="pa-status">
                            {provider.providerRequestStatus || "pending"}
                          </span>
                        </td>

                        <td>
                          <div className="pa-actions">
                            <button
                              type="button"
                              className="pa-approve-btn"
                              disabled={processingId !== null}
                              onClick={() => handleDecision(provider, "approve")}
                            >
                              {busy ? "Processing..." : "✓ Approve"}
                            </button>

                            <button
                              type="button"
                              className="pa-reject-btn"
                              disabled={processingId !== null}
                              onClick={() => handleDecision(provider, "reject")}
                            >
                              {busy ? "Processing..." : "✕ Reject"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="pa-footer">
          © {new Date().getFullYear()} AgriConnect Admin Panel
        </footer>
      </main>
    </div>
  );
}
