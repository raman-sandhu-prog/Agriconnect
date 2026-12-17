
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createCropDiseaseReport,
  getMyCropDiseaseReports,
  getCropDiseaseReportById,
} = require("../Controllers.js/cropDiseaseController");

// All routes require a logged-in farmer
router.use(protect);
router.use(authorizeRoles("farmer"));

// Save a crop disease report
router.post("/", createCropDiseaseReport);

// Get all reports for the logged-in farmer
router.get("/my-reports", getMyCropDiseaseReports);

// Get one report belonging to the logged-in farmer
router.get("/:id", getCropDiseaseReportById);

module.exports = router;
