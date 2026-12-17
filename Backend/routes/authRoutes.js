
const express = require("express");
const router = express.Router();

const {
  registerUser,
  verifyOTP,
  resendOTP,
  loginUser,
} = require("../Controllers.js/authController");

// Register and send verification OTP
router.post("/register", registerUser);

// Verify the OTP sent to the user's email
router.post("/verify-otp", verifyOTP);

// Resend OTP to an unverified account
router.post("/resend-otp", resendOTP);

// Log in only after email verification
router.post("/login", loginUser);

module.exports = router;
