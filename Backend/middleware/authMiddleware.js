
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. Please log in.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select(
      "-password -otpHash -otpExpiresAt"
    );

    if (!user) {
      return res.status(401).json({
        message: "User account not found.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account has been deactivated.",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: "Please verify your email first.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Authentication Middleware Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to access this resource.",
      });
    }

    return next();
  };
};

module.exports = {
  protect,
  authorizeRoles,
};
