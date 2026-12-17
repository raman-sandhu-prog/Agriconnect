import { NavLink } from "react-router-dom";
import { FaLeaf } from "react-icons/fa";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
      <div className="container">

        {/* Logo */}
        <NavLink
          to="/"
          className="navbar-brand d-flex align-items-center gap-2 fw-bold"
        >
          <FaLeaf className="text-success fs-3" />
          <span className="fs-4">AgriConnect</span>
        </NavLink>

        {/* Mobile Menu Button */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Content */}
        <div className="collapse navbar-collapse" id="mainNavbar">

          {/* Navigation Links */}
          <ul className="navbar-nav mx-auto text-center">

            <li className="nav-item">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `nav-link px-3 fw-semibold ${
                    isActive ? "text-success" : "text-dark"
                  }`
                }
              >
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/services"
                className={({ isActive }) =>
                  `nav-link px-3 fw-semibold ${
                    isActive ? "text-success" : "text-dark"
                  }`
                }
              >
                Services
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/how-it-works"
                className={({ isActive }) =>
                  `nav-link px-3 fw-semibold ${
                    isActive ? "text-success" : "text-dark"
                  }`
                }
              >
                How It Works
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `nav-link px-3 fw-semibold ${
                    isActive ? "text-success" : "text-dark"
                  }`
                }
              >
                About
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `nav-link px-3 fw-semibold ${
                    isActive ? "text-success" : "text-dark"
                  }`
                }
              >
                Contact
              </NavLink>
            </li>

          </ul>

          {/* Authentication Buttons */}
          <div className="d-flex flex-column flex-lg-row gap-2 text-center mt-3 mt-lg-0">

            <NavLink
              to="/login"
              className="btn btn-outline-success px-4"
            >
              Login
            </NavLink>

            <NavLink
              to="/register"
              className="btn btn-success px-4"
            >
              Register
            </NavLink>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;