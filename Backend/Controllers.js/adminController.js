
const mongoose = require("mongoose");
const User = require("../models/User");
const Service = require("../models/Service");
const BookingRequest = require("../models/BookingRequest");

// ==================================================
// GET ALL USERS
// ==================================================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -otpHash -otpExpiresAt -otpLastSentAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching users.",
    });
  }
};

// ==================================================
// CHANGE USER ROLE
// ==================================================
exports.changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["farmer", "provider"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be farmer or provider.",
      });
    }

    if (String(req.user._id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Administrator roles cannot be changed here.",
      });
    }

    user.role = role;

    if (role === "provider") {
      // Assigning a role does not automatically approve a provider.
      user.providerApproved = false;
    } else {
      user.providerApproved = false;
      user.providerRequestStatus = "none";
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message:
        role === "provider"
          ? "Provider role assigned. Approval is still required."
          : "User role changed to farmer.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        providerApproved: user.providerApproved,
        providerRequestStatus: user.providerRequestStatus,
      },
    });
  } catch (error) {
    console.error("Change user role error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while changing user role.",
    });
  }
};

// ==================================================
// GET PENDING PROVIDER APPLICATIONS
// ==================================================
exports.getPendingProviders = async (req, res) => {
  try {
    const providers = await User.find({
      providerRequestStatus: "pending",
      role: "farmer",
    })
      .select("-password -otpHash -otpExpiresAt -otpLastSentAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: providers.length,
      providers,
    });
  } catch (error) {
    console.error("Get pending providers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending provider applications.",
    });
  }
};

// ==================================================
// APPROVE PROVIDER APPLICATION
// Finds a pending application while the applicant is
// still a farmer, then promotes them to provider.
// ==================================================
exports.approveProvider = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const provider = await User.findOne({
      _id: id,
      role: "farmer",
      providerRequestStatus: "pending",
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message:
          "Pending provider application not found. Refresh the list and check that the application is still pending.",
      });
    }

    provider.role = "provider";
    provider.providerApproved = true;
    provider.providerRequestStatus = "approved";

    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Provider application approved successfully.",
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        role: provider.role,
        providerApproved: provider.providerApproved,
        providerRequestStatus: provider.providerRequestStatus,
      },
    });
  } catch (error) {
    console.error("Approve provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve provider application.",
    });
  }
};

// ==================================================
// REJECT PROVIDER APPLICATION
// The applicant remains a farmer and can apply again
// if your request form allows rejected applications.
// ==================================================
exports.rejectProvider = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const provider = await User.findOne({
      _id: id,
      role: "farmer",
      providerRequestStatus: "pending",
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message:
          "Pending provider application not found. Refresh the list and check that the application is still pending.",
      });
    }

    provider.providerApproved = false;
    provider.providerRequestStatus = "rejected";

    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Provider application rejected successfully.",
      provider: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        role: provider.role,
        providerApproved: provider.providerApproved,
        providerRequestStatus: provider.providerRequestStatus,
      },
    });
  } catch (error) {
    console.error("Reject provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject provider application.",
    });
  }
};

// ==================================================
// ADMIN DASHBOARD STATISTICS
// ==================================================
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalFarmers,
      totalProviders,
      approvedProviders,
      pendingProviders,
      totalServices,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      completedBookings,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),

      User.countDocuments({ role: "farmer" }),

      User.countDocuments({ role: "provider" }),

      User.countDocuments({
        role: "provider",
        providerApproved: true,
      }),

      // Count actual pending applications from farmers.
      User.countDocuments({
        role: "farmer",
        providerRequestStatus: "pending",
      }),

      Service.countDocuments(),

      BookingRequest.countDocuments(),

      BookingRequest.countDocuments({ status: "pending" }),

      BookingRequest.countDocuments({ status: "accepted" }),

      BookingRequest.countDocuments({ status: "completed" }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully.",
      stats: {
        totalUsers,
        totalFarmers,
        totalProviders,
        approvedProviders,
        pendingProviders,
        totalServices,
        totalBookings,
        pendingBookings,
        acceptedBookings,
        completedBookings,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard statistics.",
    });
  }
};

// ==================================================
// GET ALL SERVICES — INCLUDING UNAVAILABLE SERVICES
// ==================================================
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find()
      .populate("provider", "name email phone role providerApproved")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("Admin get services error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching services.",
    });
  }
};

// ==================================================
// ACTIVATE OR DEACTIVATE A SERVICE
// ==================================================
exports.updateServiceAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be true or false.",
      });
    }

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    // Do not reactivate services belonging to an inactive,
    // unapproved, or non-provider account.
    if (isAvailable) {
      const provider = await User.findById(service.provider);

      if (
        !provider ||
        !provider.isActive ||
        provider.role !== "provider" ||
        provider.providerApproved !== true
      ) {
        return res.status(400).json({
          success: false,
          message:
            "This service cannot be activated because its provider is not active and approved.",
        });
      }
    }

    service.isAvailable = isAvailable;
    await service.save();

    return res.status(200).json({
      success: true,
      message: isAvailable
        ? "Service activated successfully."
        : "Service deactivated successfully.",
      service,
    });
  } catch (error) {
    console.error("Admin update service error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating service availability.",
    });
  }
};
