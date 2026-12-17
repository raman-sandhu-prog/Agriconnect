
const mongoose = require("mongoose");
const User = require("../models/User");
const Service = require("../models/Service");
const BookingRequest = require("../models/BookingRequest");

// Helper: safely escape search text for regular expressions
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Helper: get the authenticated user's ID
const getUserId = (req) => req.user?.id || req.user?._id;

// ============================================
// 1. FARMER DASHBOARD
// ============================================
exports.getFarmerDashboard = async (req, res) => {
  try {
    const farmerId = getUserId(req);

    const [
      totalBookings,
      pendingBookings,
      acceptedBookings,
      completedBookings,
      rejectedBookings,
      cancelledBookings,
      spendingResult,
    ] = await Promise.all([
      BookingRequest.countDocuments({ farmer: farmerId }),
      BookingRequest.countDocuments({ farmer: farmerId, status: "pending" }),
      BookingRequest.countDocuments({ farmer: farmerId, status: "accepted" }),
      BookingRequest.countDocuments({ farmer: farmerId, status: "completed" }),
      BookingRequest.countDocuments({ farmer: farmerId, status: "rejected" }),
      BookingRequest.countDocuments({ farmer: farmerId, status: "cancelled" }),
      BookingRequest.aggregate([
        {
          $match: {
            farmer: new mongoose.Types.ObjectId(String(farmerId)),
            status: "completed",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),
    ]);

    const recentBookings = await BookingRequest.find({ farmer: farmerId })
      .populate("service", "title category price priceUnit image location")
      .populate("provider", "name phone location")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        pendingBookings,
        acceptedBookings,
        completedBookings,
        rejectedBookings,
        cancelledBookings,
        totalSpent: spendingResult[0]?.total || 0,
      },
      recentBookings,
    });
  } catch (error) {
    console.error("Farmer dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load farmer dashboard.",
    });
  }
};

// ============================================
// 2. BROWSE AVAILABLE SERVICES
// ============================================
exports.getAvailableServices = async (req, res) => {
  try {
    const { category, location, search } = req.query;
    const filter = { isAvailable: true };

    if (category) {
      if (!["equipment", "labour"].includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid service category.",
        });
      }

      filter.category = category;
    }

    if (location?.trim()) {
      filter.location = {
        $regex: escapeRegex(location.trim()),
        $options: "i",
      };
    }

    if (search?.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { location: searchRegex },
      ];
    }

    // Exclude services from inactive, unapproved, or non-provider accounts.
    const providers = await User.find({
      role: "provider",
      isActive: true,
      providerApproved: true,
    }).select("_id");

    filter.provider = { $in: providers.map((provider) => provider._id) };

    const services = await Service.find(filter)
      .populate("provider", "name phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("Available services error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch available services.",
    });
  }
};

// ============================================
// 3. VIEW SERVICE DETAILS
// ============================================
exports.getServiceDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findOne({
      _id: id,
      isAvailable: true,
    }).populate("provider", "name phone location role isActive providerApproved");

    if (
      !service ||
      !service.provider ||
      service.provider.role !== "provider" ||
      !service.provider.isActive ||
      !service.provider.providerApproved
    ) {
      return res.status(404).json({
        success: false,
        message: "Service not found or unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    console.error("Service details error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch service details.",
    });
  }
};

// ============================================
// 4. CREATE BOOKING REQUEST
// ============================================
exports.createBooking = async (req, res) => {
  try {
    const farmerId = getUserId(req);
    const { serviceId, requestedDate, duration, message } = req.body;

    if (!serviceId || !requestedDate || duration === undefined) {
      return res.status(400).json({
        success: false,
        message: "Service, requested date, and duration are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const parsedDuration = Number(duration);

    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration must be a positive whole number.",
      });
    }

    if (
      message !== undefined &&
      (typeof message !== "string" || message.trim().length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Booking message must be text and no longer than 1000 characters.",
      });
    }

    const date = new Date(requestedDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid requested date.",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      return res.status(400).json({
        success: false,
        message: "The requested date cannot be in the past.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isAvailable: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or currently unavailable.",
      });
    }

    const providerId = service.provider?._id || service.provider;

    if (!providerId) {
      return res.status(400).json({
        success: false,
        message: "This service has no assigned provider.",
      });
    }

    if (String(providerId) === String(farmerId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot book your own service.",
      });
    }

    const provider = await User.findOne({
      _id: providerId,
      role: "provider",
      isActive: true,
      providerApproved: true,
    }).select("_id");

    if (!provider) {
      return res.status(400).json({
        success: false,
        message: "This service's provider is not currently approved and active.",
      });
    }

    const price = Number(service.price);

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "This service has an invalid price.",
      });
    }

    if (!["hour", "day", "job"].includes(service.priceUnit)) {
      return res.status(400).json({
        success: false,
        message: "This service has an invalid pricing unit.",
      });
    }

    // A job is charged once. Hour/day services use price × duration.
    const totalPrice =
      service.priceUnit === "job" ? price : price * parsedDuration;

    if (!Number.isFinite(totalPrice)) {
      return res.status(400).json({
        success: false,
        message: "Unable to calculate the booking price.",
      });
    }

    const booking = await BookingRequest.create({
      service: service._id,
      farmer: farmerId,
      provider: provider._id,
      requestedDate: date,
      duration: parsedDuration,
      message: message?.trim() || "",
      totalPrice,
      status: "pending",
    });

    const populatedBooking = await BookingRequest.findById(booking._id)
      .populate("service", "title category price priceUnit image location")
      .populate("farmer", "name email phone")
      .populate("provider", "name phone location");

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully.",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create booking.",
    });
  }
};

// ============================================
// 5. GET FARMER BOOKINGS
// ============================================
exports.getMyBookings = async (req, res) => {
  try {
    const farmerId = getUserId(req);

    const bookings = await BookingRequest.find({ farmer: farmerId })
      .populate("service", "title category price priceUnit image location")
      .populate("provider", "name phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Farmer bookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your bookings.",
    });
  }
};

// ============================================
// 6. GET FARMER PROFILE
// ============================================
exports.getFarmerProfile = async (req, res) => {
  try {
    const farmerId = getUserId(req);

    const farmer = await User.findById(farmerId).select("-password");

    if (!farmer || farmer.role !== "farmer") {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      farmer,
    });
  } catch (error) {
    console.error("Farmer profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch farmer profile.",
    });
  }
};

// ============================================
// 7. UPDATE FARMER PROFILE
// ============================================
exports.updateFarmerProfile = async (req, res) => {
  try {
    const farmerId = getUserId(req);
    const { name, phone, location } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty.",
        });
      }

      updates.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || !phone.trim()) {
        return res.status(400).json({
          success: false,
          message: "Phone cannot be empty.",
        });
      }

      updates.phone = phone.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        return res.status(400).json({
          success: false,
          message: "Location must be text.",
        });
      }

      updates.location = location.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide name, phone, or location to update.",
      });
    }

    const farmer = await User.findOneAndUpdate(
      { _id: farmerId, role: "farmer" },
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      farmer,
    });
  } catch (error) {
    console.error("Update farmer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update farmer profile.",
    });
  }
};
