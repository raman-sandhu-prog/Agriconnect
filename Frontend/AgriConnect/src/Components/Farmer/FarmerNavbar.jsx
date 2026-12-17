
import { FaBars, FaBell, FaUserCircle, FaTimes } from "react-icons/fa";
import "./FarmerNavbar.css";

const FarmerNavbar = ({
  title = "Farmer Dashboard",
  onMenuClick,
  menuOpen = false,
}) => {
  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  return (
    <header className="agri-farmer-navbar">
      {/* Left section */}
      <div className="agri-farmer-navbar-left">
        <button
          type="button"
          className="agri-farmer-navbar-menu"
          onClick={onMenuClick}
          aria-label={menuOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className="agri-farmer-navbar-heading">
          <h1>{title}</h1>
          <p>
            Welcome back, {user.name || "Farmer"}!
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="agri-farmer-navbar-right">
        <button
          type="button"
          className="agri-farmer-notification"
          aria-label="Notifications"
          title="Notifications"
        >
          <FaBell />
        </button>

        <div className="agri-farmer-navbar-profile">
          <FaUserCircle className="agri-farmer-profile-icon" />

          <div className="agri-farmer-profile-info">
            <strong>{user.name || "Farmer"}</strong>
            <span>Farmer Account</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default FarmerNavbar;
