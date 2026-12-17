
const mongoose = require("mongoose");

const cropDiseaseReportSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    crop: {
      type: String,
      required: true,
      enum: [
        "Wheat",
        "Rice",
        "Cotton",
        "Tomato",
        "Mustard",
        "Potato",
        "Sugarcane",
        "Other",
      ],
    },

    symptoms: {
      type: [String],
      required: true,
      validate: {
        validator: function (value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "Please select at least one symptom.",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    assessmentTitle: {
      type: String,
      required: true,
      trim: true,
    },

    assessmentLevel: {
      type: String,
      required: true,
      enum: ["low", "medium", "high"],
    },

    assessmentAdvice: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "CropDiseaseReport",
  cropDiseaseReportSchema
);
