
const User = require("../models/User");

// Farmer submits a request to become a provider
exports.submitProviderRequest = async (req, res) => {
  try {
    const { serviceType, location, description } = req.body;

    if (!serviceType || !location || !description) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const user = await User.findById(req.user._id || req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role !== "farmer") {
      return res.status(403).json({
        success: false,
        message: "Only farmer accounts can submit this request.",
      });
    }

    if (user.providerRequestStatus === "pending") {
      return res.status(409).json({
        success: false,
        message: "Your provider request is already pending approval.",
      });
    }

    user.providerServiceType = serviceType.trim();
    user.providerRequestLocation = location.trim();
    user.providerRequestDescription = description.trim();
    user.providerRequestStatus = "pending";

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Provider request submitted successfully for admin approval.",
      request: {
        status: user.providerRequestStatus,
        serviceType: user.providerServiceType,
        location: user.providerRequestLocation,
        description: user.providerRequestDescription,
      },
    });
  } catch (error) {
    console.error("Provider request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit provider request.",
    });
  }
};

// Farmer checks their request status
exports.getProviderRequestStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id).select(
      "providerRequestStatus providerServiceType providerRequestLocation providerRequestDescription"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      request: {
        status: user.providerRequestStatus,
        serviceType: user.providerServiceType,
        location: user.providerRequestLocation,
        description: user.providerRequestDescription,
      },
    });
  } catch (error) {
    console.error("Provider request status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider request status.",
    });
  }
};
