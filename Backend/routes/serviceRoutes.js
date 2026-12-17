
const express = require("express");
const router = express.Router();

const {
  createService,
  getServices,
  getMyServices,
  updateService,
  deleteService,
} = require("../Controllers.js/serviceController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Public: browse available services
router.get("/", getServices);

// Protected: approved providers manage their services
router.get(
  "/mine",
  protect,
  authorizeRoles("provider"),
  getMyServices
);

router.post(
  "/",
  protect,
  authorizeRoles("provider"),
  createService
);

router.put(
  "/:id",
  protect,
  authorizeRoles("provider"),
  updateService
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("provider"),
  deleteService
);

module.exports = router;
