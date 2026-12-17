
const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  changePassword,
} = require("../Controllers.js/userController");

const { protect } = require("../middleware/authMiddleware");

// Check that the required handlers are available
if (
  typeof protect !== "function" ||
  typeof getMyProfile !== "function" ||
  typeof updateMyProfile !== "function" ||
  typeof changePassword !== "function"
) {
  throw new Error(
    "User routes error: Check exports in authMiddleware.js and userController.js"
  );
}

// GET: View my profile
router.get("/me", protect, getMyProfile);

// PUT: Update my profile
router.put("/me", protect, updateMyProfile);

// PUT: Change my password
router.put("/change-password", protect, changePassword);

module.exports = router;
