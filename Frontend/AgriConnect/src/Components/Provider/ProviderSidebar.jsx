import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaTools,
  FaClipboardList,
  FaWallet,
  FaUser,
  FaSignOutAlt,
  FaLeaf,
  FaTimes,
} from "react-icons/fa";
import "./ProviderSidebar.css";

const ProviderSidebar = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
    if (onClose) onClose();
  };

  const links = [
    {
      label: "Dashboard",
      path: "/provider/dashboard",
      icon: <FaHome />,
      end: true,
    },
    {
      label: "My Services",
      path: "/provider/services",
      icon: <FaTools />,
    },
    {
      label: "Booking Requests",
      path: "/provider/bookings",
      icon: <FaClipboardList />,
    },
    {
      label: "Earnings",
      path: "/provider/earnings",
      icon: <FaWallet />,
    },
    {
      label: "My Profile",
      path: "/provider/profile",
      icon: <FaUser />,
    },
  ];

  return (
    <aside
      className={`provider-sidebar ${isOpen ? "open" : ""}`}
    >
      <div className="provider-sidebar-brand">
        <div className="provider-brand-icon">
          <FaLeaf />
        </div>

        <div className="provider-brand-text">
          <h2>AgriConnect</h2>
          <span>Provider Portal</span>
        </div>

        <button
          type="button"
          className="provider-sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <FaTimes />
        </button>
      </div>

      <div className="provider-sidebar-label">
        WORKSPACE
      </div>

      <nav className="provider-sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.end ?? false}
            onClick={onClose}
            className={({ isActive }) =>
              `provider-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="provider-nav-icon">
              {link.icon}
            </span>

            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="provider-sidebar-bottom">
        <div className="provider-sidebar-help">
          <FaLeaf />

          <div>
            <strong>Grow with us!</strong>
            <p>
              Manage your agricultural services in one place.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="provider-logout-btn"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default ProviderSidebar;