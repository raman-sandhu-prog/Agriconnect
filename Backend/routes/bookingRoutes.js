
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createBooking,
  getMyBookings,
  getProviderBookings,
  updateBookingStatus,
  cancelBooking,
  getAllBookings,
} = require("../Controllers.js/bookingController");

// ============================================
// FARMER BOOKING ROUTES
// Base URL: /api/bookings
// ============================================

// Create a booking request
router.post(
  "/",
  protect,
  authorizeRoles("farmer"),
  createBooking
);

// Get bookings belonging to the logged-in farmer
router.get(
  "/mine",
  protect,
  authorizeRoles("farmer"),
  getMyBookings
);

// Cancel a farmer's own booking
router.put(
  "/:id/cancel",
  protect,
  authorizeRoles("farmer"),
  cancelBooking
);

// ============================================
// PROVIDER BOOKING ROUTES
// ============================================

// Get bookings assigned to the logged-in provider
router.get(
  "/provider",
  protect,
  authorizeRoles("provider"),
  getProviderBookings
);

// Accept, reject, or complete a booking
router.put(
  "/:id/status",
  protect,
  authorizeRoles("provider"),
  updateBookingStatus
);

// ============================================
// ADMIN BOOKING ROUTE
// ============================================

// Get all bookings
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllBookings
);

module.exports = router;
