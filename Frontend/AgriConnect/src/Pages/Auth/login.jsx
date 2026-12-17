import React, { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./Auth.css";

const API_URL = "http://localhost:5000/api/auth";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [success] = useState(
    location.state?.registrationSuccess
      ? location.state?.message ||
          "Email verified successfully. Please log in."
      : ""
  );

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.requiresVerification && data.email) {
          sessionStorage.setItem(
            "pendingVerificationEmail",
            data.email
          );

          navigate("/verify-otp", {
            state: { email: data.email },
          });

          return;
        }

        setError(data.message || "Login failed.");
        return;
      }

      if (!data.token || !data.user) {
        setError("Invalid login response received from server.");
        return;
      }

      // Read and normalize the role returned by the backend.
      const role = String(data.user.role || "")
        .trim()
        .toLowerCase();

      console.log("Logged-in user:", data.user.email);
      console.log("Role received from backend:", role);

      // Do not redirect to the farmer dashboard for an unknown role.
      if (!["admin", "provider", "farmer"].includes(role)) {
        setError(
          `Invalid user role received: "${role || "missing"}". Please check the database and backend.`
        );
        return;
      }

      // Save the authenticated user and token.
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...data.user,
          role,
        })
      );

      sessionStorage.removeItem("pendingVerificationEmail");
      sessionStorage.removeItem("otpLastSentAt");

      // Redirect according to the database role.
      switch (role) {
        case "admin":
          navigate("/admin/dashboard", { replace: true });
          break;

        case "provider":
          navigate("/provider/dashboard", { replace: true });
          break;

        case "farmer":
          navigate("/farmer/dashboard", { replace: true });
          break;

        default:
          setError("Unable to identify your account role.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Cannot connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-layout">
        <div className="auth-visual">
          <Link to="/" className="auth-brand">
            🌱 AgriConnect
          </Link>

          <div className="auth-visual-content">
            <p className="auth-eyebrow">WELCOME BACK</p>
            <h1>Growing Together, Every Day</h1>
            <p>
              Sign in to connect with agricultural services and
              opportunities.
            </p>
          </div>

          <div className="auth-visual-footer">
            Your agricultural community starts here.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-content">
            <Link to="/" className="auth-mobile-brand">
              🌱 AgriConnect
            </Link>

            <h2>Welcome Back</h2>

            <p className="auth-subtitle">
              Enter your credentials to access your account.
            </p>

            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="email">Email Address</label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>

                <div className="auth-input-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Logging In..." : "Login"}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{" "}
              <Link to="/register">Create Account</Link>
            </p>

            <Link to="/" className="auth-home">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
