import {
  FaBell,
  FaUserCircle,
  FaBars,
} from "react-icons/fa";

const AdminNavbar = ({ onMenuClick }) => {
  return (
    <header className="admin-navbar">

      <button
        className="admin-menu-btn"
        onClick={onMenuClick}
      >
        <FaBars />
      </button>

      <div className="admin-search">
        <input
          type="text"
          placeholder="Search..."
        />
      </div>

      <div className="admin-navbar-right">

        <button className="admin-notification">
          <FaBell />
          <span></span>
        </button>

        <div className="admin-user">
          <FaUserCircle />

          <div>
            <strong>Administrator</strong>
            <small>Admin</small>
          </div>
        </div>

      </div>

    </header>
  );
};

export default AdminNavbar;