
import { useEffect, useState } from "react";
import {
  FaBars,
  FaBell,
  FaChevronDown,
  FaUserCircle,
} from "react-icons/fa";
import "./ProviderNavbar.css";

const ProviderNavbar = ({ onMenuClick }) => {
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const displayName = user?.name || "Provider";

  return (
    <header className="provider-navbar">
      <div className="provider-navbar-left">
        <button
          type="button"
          className="provider-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
        >
          <FaBars />
        </button>

        <div>
          <h2>Provider Workspace</h2>
          <p>Manage your agricultural business</p>
        </div>
      </div>

      <div className="provider-navbar-right">
        <button
          type="button"
          className="provider-notification-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <FaBell />
        </button>

        <div className="provider-profile-wrapper">
          <button
            type="button"
            className="provider-profile-btn"
            onClick={() => setShowProfileMenu((current) => !current)}
            aria-expanded={showProfileMenu}
          >
            <span className="provider-avatar">
              <FaUserCircle />
            </span>

            <span className="provider-profile-name">
              <strong>{displayName}</strong>
              <small>Service Provider</small>
            </span>

            <FaChevronDown className="provider-profile-chevron" />
          </button>

          {showProfileMenu && (
            <div className="provider-profile-dropdown">
              <div className="provider-dropdown-info">
                <strong>{displayName}</strong>
                <span>{user?.email || "Provider account"}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  window.location.href = "/provider/profile";
                }}
              >
                View Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default ProviderNavbar;
