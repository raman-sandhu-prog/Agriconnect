
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  getAllUsers,
  changeUserRole,
  getPendingProviders,
  approveProvider,
  rejectProvider,
  getDashboardStats,
  getAllServices,
  updateServiceAvailability,
} = require("../Controllers.js/adminController");

// All routes require an authenticated administrator.

// User management
router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

router.put(
  "/users/:id/role",
  protect,
  authorizeRoles("admin"),
  changeUserRole
);

// Provider applications
router.get(
  "/providers/pending",
  protect,
  authorizeRoles("admin"),
  getPendingProviders
);

router.put(
  "/providers/:id/approve",
  protect,
  authorizeRoles("admin"),
  approveProvider
);

router.put(
  "/providers/:id/reject",
  protect,
  authorizeRoles("admin"),
  rejectProvider
);

// Dashboard statistics
router.get(
  "/dashboard-stats",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);

// Service management
router.get(
  "/services",
  protect,
  authorizeRoles("admin"),
  getAllServices
);

router.patch(
  "/services/:id/availability",
  protect,
  authorizeRoles("admin"),
  updateServiceAvailability
);

module.exports = router;
