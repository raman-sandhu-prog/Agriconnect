import { NavLink, useNavigate } from "react-router-dom";
import {
  FaLeaf,
  FaThLarge,
  FaSearch,
  FaCalendarAlt,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaCreditCard,
   FaRobot ,
  } from "react-icons/fa";
import "./FarmerSidebar.css";

const FarmerSidebar = ({ menuOpen, setMenuOpen }) => {
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/farmer/dashboard",
      icon: <FaThLarge />,
    },
    {
      label: "Find Services",
      path: "/farmer/services",
      icon: <FaSearch />,
    },
    {
      label: "My Bookings",
      path: "/farmer/bookings",
      icon: <FaCalendarAlt />,
    },
    {
      label: "Payments",
      path: "/farmer/payments",
      icon: <FaCreditCard />,
    },
    {
      label: "My Profile",
      path: "/farmer/profile",
      icon: <FaUserCircle />,
    },
    {
     label:"Assistant",
     path:"/farmer/Assistant",
     icon:<FaRobot/>
    },
  ];

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        className="agri-farmer-menu-toggle"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Overlay for mobile sidebar */}
      {menuOpen && (
        <button
          type="button"
          className="agri-farmer-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`agri-farmer-sidebar ${
          menuOpen ? "agri-farmer-sidebar-open" : ""
        }`}
      >
        <div className="agri-farmer-sidebar-brand">
          <span className="agri-farmer-brand-icon">
            <FaLeaf />
          </span>

          <div>
            <h2>AgriConnect</h2>
            <p>Farmer Panel</p>
          </div>
        </div>

        <div className="agri-farmer-sidebar-label">
          MAIN MENU
        </div>

        <nav className="agri-farmer-sidebar-nav">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/farmer/dashboard"}
              className={({ isActive }) =>
                `agri-farmer-sidebar-link ${
                  isActive ? "agri-farmer-sidebar-active" : ""
                }`
              }
              onClick={closeMenu}
            >
              <span className="agri-farmer-link-icon">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="agri-farmer-sidebar-bottom">
          <div className="agri-farmer-sidebar-note">
            <FaLeaf />
            <p>Growing better, together.</p>
          </div>

          <button
            type="button"
            className="agri-farmer-logout"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default FarmerSidebar;