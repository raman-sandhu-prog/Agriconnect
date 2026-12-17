
const express = require("express");
const router = express.Router();

const {
  getFarmerDashboard,
  getAvailableServices,
  getServiceDetails,
  createBooking,
  getMyBookings,
  getFarmerProfile,
  updateFarmerProfile,
} = require("../Controllers.js/farmerController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  submitProviderRequest,
  getProviderRequestStatus,
} = require("../Controllers.js/providerRequestController");

// Authentication and farmer authorization
router.use(protect);
router.use(authorizeRoles("farmer"));

// Dashboard
router.get("/dashboard", getFarmerDashboard);

// Available services
router.get("/services", getAvailableServices);
router.get("/services/:id", getServiceDetails);

// Bookings
router.post("/bookings", createBooking);
router.get("/bookings", getMyBookings);

// Profile
router.get("/profile", getFarmerProfile);
router.put("/profile", updateFarmerProfile);

// Provider approval request
router.post("/provider-request", submitProviderRequest);
router.get("/provider-request", getProviderRequestStatus);

module.exports = router;
