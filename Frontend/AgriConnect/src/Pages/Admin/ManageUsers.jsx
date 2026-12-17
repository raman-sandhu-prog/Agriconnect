
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../services/api";
import AdminSidebar from "../../Components/Admin/AdminSidebar";
import "./ManageUsers.css";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/admin/users");
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        (user.name || "").toLowerCase().includes(query) ||
        (user.email || "").toLowerCase().includes(query) ||
        (user.phone || "").toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  async function changeRole(user) {
    const newRole = user.role === "farmer" ? "provider" : "farmer";

    const confirmed = window.confirm(
      `Change ${user.name}'s role from ${user.role} to ${newRole}?`
    );

    if (!confirmed) return;

    setUpdatingId(user._id);
    setError("");
    setSuccess("");

    try {
      await apiRequest(`/admin/users/${user._id}/role`, {
        method: "PUT",
        body: JSON.stringify({ role: newRole }),
      });

      setSuccess(`Role updated successfully for ${user.name}.`);
      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to update user role.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="manage-users-page">
        <header className="users-header">
          <div>
            <p className="users-eyebrow">
              AGRICONNECT ADMINISTRATION
            </p>
            <h1>Manage Users</h1>
            <p>
              View accounts and manage farmer and provider roles.
            </p>
          </div>

          <button
            className="users-refresh-btn"
            onClick={loadUsers}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        <section className="users-summary">
          <div className="users-summary-card">
            <span>Total Users</span>
            <strong>{users.length}</strong>
          </div>

          <div className="users-summary-card">
            <span>Farmers</span>
            <strong>
              {users.filter((u) => u.role === "farmer").length}
            </strong>
          </div>

          <div className="users-summary-card">
            <span>Providers</span>
            <strong>
              {users.filter((u) => u.role === "provider").length}
            </strong>
          </div>

          <div className="users-summary-card">
            <span>Admins</span>
            <strong>
              {users.filter((u) => u.role === "admin").length}
            </strong>
          </div>
        </section>

        <section className="users-table-section">
          <div className="users-toolbar">
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All roles</option>
              <option value="farmer">Farmers</option>
              <option value="provider">Providers</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          {error && (
            <div
              className="users-alert users-alert-error"
              role="alert"
            >
              {error}
              <p>
                If access is denied, log in with a valid admin account
                and ensure your token is stored in localStorage.
              </p>
            </div>
          )}

          {success && (
            <div
              className="users-alert users-alert-success"
              role="status"
            >
              {success}
            </div>
          )}

          {loading ? (
            <p className="users-empty">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <div className="users-empty">
              <span>👥</span>
              <h3>No users found</h3>
              <p>Try another search term or filter.</p>
            </div>
          ) : (
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Account</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="users-identity">
                          <div className="users-avatar">
                            {(user.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {user.name || "Unnamed user"}
                            </strong>
                            <span>{user.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{user.phone || "—"}</td>

                      <td>
                        <span
                          className={`role-badge role-${user.role}`}
                        >
                          {user.role}
                        </span>

                        {user.role === "provider" && (
                          <small className="provider-status">
                            {user.providerApproved
                              ? "Approved"
                              : "Pending approval"}
                          </small>
                        )}
                      </td>

                      <td>
                        <span
                          className={`account-badge ${
                            user.isActive === false
                              ? "account-inactive"
                              : "account-active"
                          }`}
                        >
                          {user.isActive === false
                            ? "Inactive"
                            : "Active"}
                        </span>
                      </td>

                      <td>
                        {user.createdAt
                          ? new Date(
                              user.createdAt
                            ).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        {user.role === "farmer" ||
                        user.role === "provider" ? (
                          <button
                            className="change-role-btn"
                            onClick={() => changeRole(user)}
                            disabled={updatingId === user._id}
                          >
                            {updatingId === user._id
                              ? "Updating..."
                              : user.role === "farmer"
                              ? "Make Provider"
                              : "Make Farmer"}
                          </button>
                        ) : (
                          <span className="protected-label">
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <footer className="users-table-footer">
            Showing {filteredUsers.length} of {users.length} users
          </footer>
        </section>
      </main>
    </div>
  );
}
