
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// OTP settings
const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_WAIT_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

// Hash OTP before storing it in MongoDB
const hashOTP = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

// Generate a six-digit OTP
const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

// Create the Gmail transporter
const createTransporter = () => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error(
      "EMAIL_USER or EMAIL_PASS is missing from the environment."
    );
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
};

// Send verification email
const sendOTPEmail = async (email, otp, name) => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"AgriConnect" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your AgriConnect account",
    text: `Hello ${name},

Your AgriConnect verification OTP is: ${otp}

This OTP expires in ${OTP_EXPIRY_MINUTES} minutes.

If you did not request this, please ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#237a3b">Welcome to AgriConnect!</h2>
        <p>Hello ${String(name).replace(/[&<>"']/g, (c) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c])},</p>
        <p>Use the following OTP to verify your email address:</p>
        <div style="font-size:30px;font-weight:bold;letter-spacing:8px;padding:16px;background:#f0fdf4;text-align:center;color:#166534">
          ${otp}
        </div>
        <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color:#6b7280;font-size:12px">If you did not request this email, you can ignore it.</p>
      </div>
    `,
  });
};

// ============================================
// REGISTER
// POST /api/auth/register
// ============================================
const registerUser = async (req, res) => {
  let createdUser;

  try {
    const { name, email, phone, password, location } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Enter your name, email, phone, and a password of at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      if (existingUser.emailVerified) {
        return res.status(409).json({
          success: false,
          message: "Email already registered. Please log in.",
        });
      }

      return res.status(409).json({
        success: false,
        message:
          "This email has a pending verification. Please use Resend OTP.",
        pendingVerification: true,
        email: normalizedEmail,
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from the environment.");
    }

    const otp = generateOTP();
    const hashedPassword = await bcrypt.hash(password, 12);

    createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      location:
        typeof location === "string" ? location.trim() : "",
      role: "farmer",
      providerApproved: false,
      emailVerified: false,
      otpHash: hashOTP(otp),
      otpExpiresAt: new Date(
        Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
      ),
      otpLastSentAt: new Date(),
      otpAttempts: 0,
    });

    // If email delivery fails, remove this newly created account
    // so the user can retry registration.
    try {
      await sendOTPEmail(
        normalizedEmail,
        otp,
        createdUser.name
      );
    } catch (emailError) {
      await User.deleteOne({ _id: createdUser._id });
      createdUser = null;
      throw emailError;
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Check your email for the OTP.",
      email: normalizedEmail,
      requiresVerification: true,
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Registration or OTP email delivery failed. Please check the server email configuration and try again.",
    });
  }
};

// ============================================
// VERIFY OTP
// POST /api/auth/verify-otp
// ============================================
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !email.trim() ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter your registered email and six-digit OTP.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+otpHash +otpExpiresAt +otpAttempts");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found for this email.",
      });
    }

    if (user.emailVerified) {
      return res.status(200).json({
        success: true,
        message: "Email is already verified. Please log in.",
      });
    }

    if (
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
        expired: true,
      });
    }

    if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Please resend the OTP.",
      });
    }

    if (hashOTP(otp) !== user.otpHash) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;

      if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
        user.otpHash = null;
        user.otpExpiresAt = null;
      }

      await user.save();

      return res.status(400).json({
        success: false,
        message:
          user.otpAttempts >= MAX_OTP_ATTEMPTS
            ? "Too many incorrect attempts. Please resend the OTP."
            : "Incorrect OTP. Please try again.",
      });
    }

    user.emailVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("OTP verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed. Please try again.",
    });
  }
};

// ============================================
// RESEND OTP
// POST /api/auth/resend-otp
// ============================================
const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Registered email is required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+otpLastSentAt +otpHash +otpExpiresAt");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found for this email. Please register first.",
      });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified. Please log in.",
      });
    }

    if (user.otpLastSentAt) {
      const waitMs =
        OTP_RESEND_WAIT_SECONDS * 1000 -
        (Date.now() - user.otpLastSentAt.getTime());

      if (waitMs > 0) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting another OTP.`,
          retryAfterSeconds: Math.ceil(waitMs / 1000),
        });
      }
    }

    const otp = generateOTP();

    // Save the replacement OTP and invalidate the old one.
    user.otpHash = hashOTP(otp);
    user.otpExpiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );
    user.otpLastSentAt = new Date();
    user.otpAttempts = 0;

    await user.save();

    try {
      await sendOTPEmail(user.email, otp, user.name);
    } catch (emailError) {
      console.error("Resend OTP email error:", emailError.message);

      // Invalidate the code if delivery failed.
      user.otpHash = null;
      user.otpExpiresAt = null;
      await user.save();

      return res.status(500).json({
        success: false,
        message: "Could not send OTP email. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not resend OTP. Please try again.",
    });
  }
};

// ============================================
// LOGIN
// POST /api/auth/login
// ============================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact the administrator.",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email with OTP before logging in.",
        requiresVerification: true,
        email: user.email,
      });
    }

    if (
      typeof user.password !== "string" ||
      !user.password
    ) {
      console.error("Stored password missing for user:", user._id);

      return res.status(500).json({
        success: false,
        message:
          "This account has no stored password. Please register again.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from the environment.");
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        role: user.role,
        providerApproved: user.providerApproved,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

module.exports = {
  registerUser,
  verifyOTP,
  resendOTP,
  loginUser,
};
