import { useEffect, useState } from "react";
import {
  FaUserCircle,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaEdit,
  FaSave,
  FaTimes,
  FaSyncAlt,
} from "react-icons/fa";

import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import {
  getFarmerProfile,
  updateFarmerProfile,
} from "../../services/farmerService";

import "./FarmerProfile.css";

function FarmerProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    location: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getFarmerProfile();
      const user =
        result?.user ||
        result?.profile ||
        result?.data?.user ||
        result?.data?.profile ||
        result?.data ||
        result;

      if (!user || typeof user !== "object" || Array.isArray(user)) {
        throw new Error("Invalid profile response from server.");
      }

      const details = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        location: user.location || "",
      };

      setProfile(details);
      setFormData({
        name: details.name,
        phone: details.phone,
        location: details.location,
      });
    } catch (err) {
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      phone: profile.phone,
      location: profile.location,
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const location = formData.location.trim();

    if (!name || !phone) {
      setError("Name and phone number are required.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      setSaving(true);

      const result = await updateFarmerProfile({
        name,
        phone,
        location,
      });

      if (result?.success === false) {
        throw new Error(result.message || "Profile update failed.");
      }

      const returnedUser =
        result?.user ||
        result?.profile ||
        result?.data?.user ||
        result?.data?.profile;

      const updatedProfile = {
        ...profile,
        name: returnedUser?.name || name,
        phone: returnedUser?.phone || phone,
        location:
          returnedUser?.location !== undefined
            ? returnedUser.location
            : location,
      };

      setProfile(updatedProfile);
      setFormData({
        name: updatedProfile.name,
        phone: updatedProfile.phone,
        location: updatedProfile.location,
      });

      // Keep the locally stored user details in sync, if available.
      try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...parsedUser,
              name: updatedProfile.name,
              phone: updatedProfile.phone,
              location: updatedProfile.location,
            })
          );
        }
      } catch {
        // Profile update succeeded; local cache synchronization is optional.
      }

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard farmer-profile-page">
        <FarmerNavbar
          title="My Profile"
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="farmer-dashboard-content">
          <div className="farmer-profile-heading">
            <div>
              <span className="farmer-profile-eyebrow">
                FARMER PANEL
              </span>
              <h1>My Profile</h1>
              <p>Manage your personal and contact information.</p>
            </div>

            <button
              type="button"
              className="farmer-profile-refresh"
              onClick={loadProfile}
              disabled={loading || saving}
            >
              <FaSyncAlt /> Refresh
            </button>
          </div>

          {error && (
            <div className="farmer-profile-alert error">
              {error}
            </div>
          )}

          {success && (
            <div className="farmer-profile-alert success">
              {success}
            </div>
          )}

          {loading ? (
            <div className="farmer-profile-loading">
              Loading your profile...
            </div>
          ) : (
            <div className="farmer-profile-grid">
              <section className="farmer-profile-card">
                <div className="farmer-profile-cover" />

                <div className="farmer-profile-avatar">
                  <FaUserCircle />
                </div>

                <div className="farmer-profile-identity">
                  <h2>{profile.name || "Farmer"}</h2>
                  <p>{profile.email || "Email not available"}</p>
                  <span className="farmer-profile-role">
                    Farmer Account
                  </span>
                </div>

                <div className="farmer-profile-divider" />

                <div className="farmer-profile-contact">
                  <div>
                    <FaEnvelope />
                    <span>{profile.email || "Not provided"}</span>
                  </div>

                  <div>
                    <FaPhone />
                    <span>{profile.phone || "Not provided"}</span>
                  </div>

                  <div>
                    <FaMapMarkerAlt />
                    <span>{profile.location || "Location not added"}</span>
                  </div>
                </div>
              </section>

              <section className="farmer-profile-form-card">
                <div className="farmer-profile-form-heading">
                  <div>
                    <h2>Personal Information</h2>
                    <p>Keep your account information up to date.</p>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      className="farmer-profile-edit"
                      onClick={() => {
                        setSuccess("");
                        setError("");
                        setEditing(true);
                      }}
                    >
                      <FaEdit /> Edit Profile
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="farmer-profile-fields">
                    <div className="farmer-profile-field">
                      <label htmlFor="profile-name">Full Name</label>
                      <input
                        id="profile-name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        disabled={!editing || saving}
                        required
                        maxLength={100}
                      />
                    </div>

                    <div className="farmer-profile-field">
                      <label htmlFor="profile-email">Email Address</label>
                      <input
                        id="profile-email"
                        type="email"
                        value={profile.email}
                        disabled
                      />
                      <small>Email cannot be changed here.</small>
                    </div>

                    <div className="farmer-profile-field">
                      <label htmlFor="profile-phone">Phone Number</label>
                      <input
                        id="profile-phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        disabled={!editing || saving}
                        required
                        maxLength={20}
                      />
                    </div>

                    <div className="farmer-profile-field">
                      <label htmlFor="profile-location">Location</label>
                      <input
                        id="profile-location"
                        name="location"
                        type="text"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Enter your village, city or area"
                        disabled={!editing || saving}
                        maxLength={200}
                      />
                    </div>
                  </div>

                  {editing && (
                    <div className="farmer-profile-actions">
                      <button
                        type="button"
                        className="farmer-profile-cancel"
                        onClick={handleCancel}
                        disabled={saving}
                      >
                        <FaTimes /> Cancel
                      </button>

                      <button
                        type="submit"
                        className="farmer-profile-save"
                        disabled={saving}
                      >
                        <FaSave />
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  )}
                </form>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default FarmerProfile;
