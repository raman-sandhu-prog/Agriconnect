const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createDummyPayment,
  confirmDummyPayment,
  getMyPayments,
  getProviderPayments,
  getProviderEarnings,
} = require("../Controllers.js/PaymentController");

router.post(
  "/create",
  protect,
  authorizeRoles("farmer"),
  createDummyPayment
);

router.post(
  "/confirm",
  protect,
  authorizeRoles("farmer"),
  confirmDummyPayment
);

router.get(
  "/mine",
  protect,
  authorizeRoles("farmer"),
  getMyPayments
);

router.get(
  "/provider",
  protect,
  authorizeRoles("provider"),
  getProviderPayments
);

router.get(
  "/provider/earnings",
  protect,
  authorizeRoles("provider"),
  getProviderEarnings
);

module.exports = router;
