import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./Auth.css";

const API_URL = "http://localhost:5000/api/auth";
const RESEND_WAIT_SECONDS = 60;

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    location.state?.email ||
      sessionStorage.getItem("pendingVerificationEmail") ||
      ""
  );

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [remaining, setRemaining] = useState(() => {
    const lastSent = Number(
      sessionStorage.getItem("otpLastSentAt") || 0
    );

    if (!lastSent) return 0;

    return Math.max(
      0,
      RESEND_WAIT_SECONDS -
        Math.floor((Date.now() - lastSent) / 1000)
    );
  });

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
      sessionStorage.setItem(
        "pendingVerificationEmail",
        location.state.email
      );
    }
  }, [location.state]);

  useEffect(() => {
    if (remaining <= 0) return undefined;

    const timer = setTimeout(() => {
      setRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [remaining]);

  const handleVerify = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Enter the email address used during registration.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "OTP verification failed.");
        return;
      }

      sessionStorage.removeItem("pendingVerificationEmail");
      sessionStorage.removeItem("otpLastSentAt");

      navigate("/login", {
        state: {
          registrationSuccess: true,
          message:
            data.message ||
            "Email verified successfully. Please log in.",
        },
        replace: true,
      });
    } catch (err) {
      console.error("OTP verification error:", err);
      setError("Cannot connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Enter your registered email address first.");
      return;
    }

    setResending(true);

    try {
      const response = await fetch(`${API_URL}/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to resend OTP.");

        if (data.retryAfterSeconds) {
          const wait = Number(data.retryAfterSeconds);

          setRemaining(wait);
          sessionStorage.setItem(
            "otpLastSentAt",
            String(
              Date.now() -
                (RESEND_WAIT_SECONDS - wait) * 1000
            )
          );
        }

        return;
      }

      const normalizedEmail = email.trim().toLowerCase();

      setEmail(normalizedEmail);
      setOtp("");
      setRemaining(RESEND_WAIT_SECONDS);
      setSuccess(
        data.message || "A new OTP has been sent to your email."
      );

      sessionStorage.setItem(
        "pendingVerificationEmail",
        normalizedEmail
      );
      sessionStorage.setItem("otpLastSentAt", String(Date.now()));
    } catch (err) {
      console.error("Resend OTP error:", err);
      setError("Cannot connect to the server. Please try again.");
    } finally {
      setResending(false);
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
            <p className="auth-eyebrow">EMAIL VERIFICATION</p>
            <h1>One More Step to Get Started</h1>
            <p>
              Verify your email address to access your AgriConnect
              account.
            </p>
          </div>

          <div className="auth-visual-footer">
            Connecting agriculture with opportunity.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-content">
            <Link to="/" className="auth-mobile-brand">
              🌱 AgriConnect
            </Link>

            <h2>Verify Your Email</h2>
            <p className="auth-subtitle">
              Enter the six-digit code sent to your email address.
            </p>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleVerify} className="auth-form">
              <div className="auth-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="otp">Verification Code</label>
                <input
                  id="otp"
                  type="text"
                  className="form-control"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(event) =>
                    setOtp(
                      event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6)
                    )
                  }
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                />
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>

            <div className="auth-resend-section">
              <p>Didn't receive the code?</p>

              <button
                type="button"
                onClick={handleResend}
                disabled={resending || remaining > 0}
                className="auth-resend-button"
              >
                {resending
                  ? "Sending..."
                  : remaining > 0
                  ? `Resend OTP in ${remaining}s`
                  : "Resend OTP"}
              </button>
            </div>

            <p className="auth-switch">
              Already verified? <Link to="/login">Login</Link>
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

export default VerifyOTP;