
const CropDiseaseReport = require("../models/CropDiseaseReport");

// ============================================
// 1. SAVE A CROP DISEASE REPORT
// POST /api/crop-disease
// ============================================
const createCropDiseaseReport = async (req, res) => {
  try {
    const {
      crop,
      symptoms,
      description,
      assessmentTitle,
      assessmentLevel,
      assessmentAdvice,
    } = req.body;

    if (!crop || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select a crop and at least one symptom.",
      });
    }

    if (!assessmentTitle || !assessmentLevel || !assessmentAdvice) {
      return res.status(400).json({
        success: false,
        message: "Crop assessment details are required.",
      });
    }

    const report = await CropDiseaseReport.create({
      farmer: req.user._id,
      crop,
      symptoms,
      description: description || "",
      assessmentTitle,
      assessmentLevel,
      assessmentAdvice,
    });

    return res.status(201).json({
      success: true,
      message: "Crop disease report saved successfully.",
      report,
    });
  } catch (error) {
    console.error("Create crop disease report error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while saving the crop report.",
    });
  }
};

// ============================================
// 2. GET REPORTS FOR THE LOGGED-IN FARMER
// GET /api/crop-disease/my-reports
// ============================================
const getMyCropDiseaseReports = async (req, res) => {
  try {
    const reports = await CropDiseaseReport.find({
      farmer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get crop disease reports error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving crop reports.",
    });
  }
};

// ============================================
// 3. GET ONE REPORT BELONGING TO THE FARMER
// GET /api/crop-disease/:id
// ============================================
const getCropDiseaseReportById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop report ID.",
      });
    }

    const report = await CropDiseaseReport.findOne({
      _id: id,
      farmer: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Crop report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    console.error("Get crop disease report error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving the crop report.",
    });
  }
};

module.exports = {
  createCropDiseaseReport,
  getMyCropDiseaseReports,
  getCropDiseaseReportById,
};
