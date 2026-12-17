
import { useEffect, useState } from "react";
import ProviderSidebar from "../../Components/Provider/ProviderSidebar";
import ProviderNavbar from "../../Components/Provider/ProviderNavbar";
import "./providerProfile.css";

const API_URL = "http://localhost:5000/api/users/me";

function ProviderProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        const user = data.user || data;

        setProfile({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          location: user.location || "",
        });
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    } else {
      setError("Please log in again to view your profile.");
      setLoading(false);
    }
  }, [token]);

  const handleChange = (event) => {
    setProfile((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          location: profile.location,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      const updatedUser = data.user || data;

      setProfile((previous) => ({
        ...previous,
        name: updatedUser.name || previous.name,
        phone: updatedUser.phone || previous.phone,
        location: updatedUser.location || previous.location,
      }));

      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          name: updatedUser.name || profile.name,
          phone: updatedUser.phone || profile.phone,
          location: updatedUser.location || profile.location,
        })
      );

      setMessage(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="provider-profile-loading">Loading profile...</div>;
  }

  return (
    <div className="provider-profile-layout">
      <ProviderSidebar />

      <main className="provider-profile-main">
        <ProviderNavbar />

        <section className="provider-profile-content">
          <div className="provider-profile-heading">
            <span className="provider-profile-eyebrow">ACCOUNT SETTINGS</span>
            <h1>My Profile</h1>
            <p>Manage your personal information and provider details.</p>
          </div>

          <div className="provider-profile-card">
            <div className="provider-profile-avatar">
              {profile.name.trim().charAt(0).toUpperCase() || "P"}
            </div>

            <div className="provider-profile-identity">
              <h2>{profile.name || "Provider"}</h2>
              <p>{profile.email}</p>
              <span>Service Provider</span>
            </div>

            <div className="provider-profile-status">
              <span className="provider-profile-status-dot" />
              Account Profile
            </div>
          </div>

          {message && (
            <div className="provider-profile-success">{message}</div>
          )}

          {error && <div className="provider-profile-error">{error}</div>}

          <form
            className="provider-profile-form"
            onSubmit={handleSubmit}
          >
            <div className="provider-profile-form-heading">
              <h2>Personal Information</h2>
              <p>Keep your contact details up to date.</p>
            </div>

            <div className="provider-profile-fields">
              <label>
                Full Name
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Enter your full name"
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                />
                <small>Email cannot be changed here.</small>
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  required
                  placeholder="Enter your phone number"
                />
              </label>

              <label>
                Location
                <input
                  type="text"
                  name="location"
                  value={profile.location}
                  onChange={handleChange}
                  placeholder="Village, city or district"
                />
              </label>
            </div>

            <div className="provider-profile-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default ProviderProfile;
