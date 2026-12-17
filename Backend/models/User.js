
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["farmer", "provider", "admin"],
      default: "farmer",
      required: true,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    providerApproved: {
      type: Boolean,
      default: false,
    },

    // Provider approval request
    providerRequestStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },

    providerServiceType: {
      type: String,
      trim: true,
      default: "",
    },

    providerRequestLocation: {
      type: String,
      trim: true,
      default: "",
    },

    providerRequestDescription: {
      type: String,
      trim: true,
      default: "",
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    // Hashed OTP; excluded from normal queries
    otpHash: {
      type: String,
      default: null,
      select: false,
    },

    // OTP expiration time
    otpExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Last time an OTP was sent
    otpLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Failed OTP verification attempts
    otpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
