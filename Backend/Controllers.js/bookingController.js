
const mongoose = require("mongoose");
const BookingRequest = require("../models/BookingRequest");
const Service = require("../models/Service");
const User = require("../models/User");

// Calculate booking end time.
const getBookingEnd = (requestedDate, duration, priceUnit) => {
  const endDate = new Date(requestedDate);

  if (priceUnit === "hour") {
    endDate.setHours(endDate.getHours() + duration);
  } else {
    endDate.setDate(
      endDate.getDate() + (priceUnit === "job" ? 1 : duration)
    );
  }

  return endDate;
};

// Reusable populated booking query.
const populatedBooking = (id) =>
  BookingRequest.findById(id)
    .populate("service")
    .populate("farmer", "name email phone location")
    .populate("provider", "name email phone");

// ==========================================
// 1. CREATE BOOKING REQUEST
// ==========================================
exports.createBooking = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can request services.",
      });
    }

    const { serviceId, requestedDate, duration, message } = req.body;

    if (!serviceId || !requestedDate || duration === undefined) {
      return res.status(400).json({
        message: "Service, requested date, and duration are required.",
      });
    }

    if (!mongoose.isValidObjectId(serviceId)) {
      return res.status(400).json({
        message: "Invalid service ID.",
      });
    }

    const date = new Date(requestedDate);
    const bookingDuration = Number(duration);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        message: "Please provide a valid future booking date.",
      });
    }

    if (!Number.isInteger(bookingDuration) || bookingDuration < 1) {
      return res.status(400).json({
        message: "Duration must be a positive whole number.",
      });
    }

    if (message !== undefined && typeof message !== "string") {
      return res.status(400).json({
        message: "Booking message must be text.",
      });
    }

    if (typeof message === "string" && message.length > 1000) {
      return res.status(400).json({
        message: "Message cannot exceed 1000 characters.",
      });
    }

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    if (service.isAvailable !== true) {
      return res.status(400).json({
        message: "This service is currently unavailable.",
      });
    }

    if (String(service.provider) === String(req.user._id)) {
      return res.status(400).json({
        message: "You cannot book your own service.",
      });
    }

    const provider = await User.findById(service.provider);

    if (
      !provider ||
      !provider.isActive ||
      provider.role !== "provider" ||
      provider.providerApproved !== true
    ) {
      return res.status(400).json({
        message: "This service provider is not currently approved.",
      });
    }

    const priceUnit = service.priceUnit;

    if (!["hour", "day", "job"].includes(priceUnit)) {
      return res.status(400).json({
        message: "The service has an invalid price unit.",
      });
    }

    const price = Number(service.price);

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        message: "The service has an invalid price.",
      });
    }

    // Job-based services are charged once per booking.
    const billableDuration = priceUnit === "job" ? 1 : bookingDuration;
    const totalPrice = price * billableDuration;

    if (!Number.isFinite(totalPrice)) {
      return res.status(400).json({
        message: "Unable to calculate the booking price.",
      });
    }

    const requestedEnd = getBookingEnd(
      date,
      bookingDuration,
      priceUnit
    );

    // Populate service so each existing booking's price unit is available.
    const existingBookings = await BookingRequest.find({
      service: service._id,
      status: { $in: ["pending", "accepted"] },
    }).populate("service", "priceUnit");

    const hasConflict = existingBookings.some((booking) => {
      const existingUnit = booking.service?.priceUnit || priceUnit;

      const existingEnd = getBookingEnd(
        booking.requestedDate,
        booking.duration,
        existingUnit
      );

      return date < existingEnd && requestedEnd > booking.requestedDate;
    });

    if (hasConflict) {
      return res.status(409).json({
        message:
          "This service already has a pending or accepted booking for that time.",
      });
    }

    const booking = await BookingRequest.create({
      service: service._id,
      farmer: req.user._id,
      provider: provider._id,
      requestedDate: date,
      duration: bookingDuration,
      message: message || "",
      totalPrice,
      status: "pending",
    });

    return res.status(201).json({
      message: "Booking request created successfully.",
      booking: await populatedBooking(booking._id),
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Server error while creating booking.",
    });
  }
};

// ==========================================
// 2. GET FARMER'S BOOKINGS
// ==========================================
exports.getMyBookings = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can access their bookings.",
      });
    }

    const bookings = await BookingRequest.find({
      farmer: req.user._id,
    })
      .populate("service")
      .populate("provider", "name email phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get farmer bookings error:", error);

    return res.status(500).json({
      message: "Server error while fetching your bookings.",
    });
  }
};

// ==========================================
// 3. FARMER DASHBOARD STATISTICS
// ==========================================
exports.getFarmerDashboardStats = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can access farmer dashboard statistics.",
      });
    }

    const farmerId = req.user._id;

    const [
      totalBookings,
      pendingBookings,
      acceptedBookings,
      rejectedBookings,
      completedBookings,
      cancelledBookings,
      spendingResult,
    ] = await Promise.all([
      BookingRequest.countDocuments({ farmer: farmerId }),
      BookingRequest.countDocuments({
        farmer: farmerId,
        status: "pending",
      }),
      BookingRequest.countDocuments({
        farmer: farmerId,
        status: "accepted",
      }),
      BookingRequest.countDocuments({
        farmer: farmerId,
        status: "rejected",
      }),
      BookingRequest.countDocuments({
        farmer: farmerId,
        status: "completed",
      }),
      BookingRequest.countDocuments({
        farmer: farmerId,
        status: "cancelled",
      }),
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

    return res.status(200).json({
      stats: {
        totalBookings,
        pendingBookings,
        acceptedBookings,
        rejectedBookings,
        completedBookings,
        cancelledBookings,
        totalSpent: spendingResult[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error("Farmer dashboard stats error:", error);

    return res.status(500).json({
      message: "Server error while fetching dashboard statistics.",
    });
  }
};

// ==========================================
// 4. GET PROVIDER'S BOOKING REQUESTS
// ==========================================
exports.getProviderBookings = async (req, res) => {
  try {
    if (
      req.user.role !== "provider" ||
      req.user.providerApproved !== true
    ) {
      return res.status(403).json({
        message: "Your provider account is not approved.",
      });
    }

    const bookings = await BookingRequest.find({
      provider: req.user._id,
    })
      .populate("service")
      .populate("farmer", "name email phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get provider bookings error:", error);

    return res.status(500).json({
      message: "Server error while fetching provider bookings.",
    });
  }
};

// ==========================================
// 5. PROVIDER UPDATES BOOKING STATUS
// ==========================================
exports.updateBookingStatus = async (req, res) => {
  try {
    if (
      req.user.role !== "provider" ||
      req.user.providerApproved !== true
    ) {
      return res.status(403).json({
        message: "Your provider account is not approved.",
      });
    }

    const { status } = req.body;

    if (!["accepted", "rejected", "completed"].includes(status)) {
      return res.status(400).json({
        message: "Status must be accepted, rejected, or completed.",
      });
    }

    const booking = await BookingRequest.findOne({
      _id: req.params.id,
      provider: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking request not found.",
      });
    }

    if (
      ["accepted", "rejected"].includes(status) &&
      booking.status !== "pending"
    ) {
      return res.status(400).json({
        message: "Only pending bookings can be accepted or rejected.",
      });
    }

    if (
      status === "completed" &&
      booking.status !== "accepted"
    ) {
      return res.status(400).json({
        message: "Only accepted bookings can be completed.",
      });
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json({
      message: `Booking ${status} successfully.`,
      booking: await populatedBooking(booking._id),
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      message: "Server error while updating booking status.",
    });
  }
};

// ==========================================
// 6. FARMER CANCELS A BOOKING
// ==========================================
exports.cancelBooking = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can cancel their bookings.",
      });
    }

    const booking = await BookingRequest.findOne({
      _id: req.params.id,
      farmer: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking request not found.",
      });
    }

    if (!["pending", "accepted"].includes(booking.status)) {
      return res.status(400).json({
        message: "This booking can no longer be cancelled.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    return res.status(200).json({
      message: "Booking cancelled successfully.",
      booking: await populatedBooking(booking._id),
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Server error while cancelling booking.",
    });
  }
};

// ==========================================
// 7. ADMIN VIEWS ALL BOOKINGS
// ==========================================
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await BookingRequest.find()
      .populate("service")
      .populate("farmer", "name email phone location")
      .populate("provider", "name email phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get all bookings error:", error);

    return res.status(500).json({
      message: "Server error while fetching bookings.",
    });
  }
};
