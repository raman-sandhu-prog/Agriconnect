
const mongoose = require("mongoose");
const Service = require("../models/Service");
const User = require("../models/User");

// Escape search input before using it in a regular expression.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get the authenticated user's ID.
const getUserId = (req) => req.user?.id || req.user?._id;

// Find an active, approved provider.
const getApprovedProvider = async (userId) =>
  User.findOne({
    _id: userId,
    role: "provider",
    isActive: true,
    providerApproved: true,
  });

// ============================================
// 1. CREATE SERVICE
// ============================================
exports.createService = async (req, res) => {
  try {
    const user = await getApprovedProvider(getUserId(req));

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Only active, approved providers can create services.",
      });
    }

    const {
      title,
      category,
      description,
      price,
      priceUnit,
      location,
      image,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !["equipment", "labour"].includes(category) ||
      typeof description !== "string" ||
      !description.trim() ||
      price === undefined ||
      price === "" ||
      !location ||
      typeof location !== "string" ||
      !location.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid title, category, description, price, and location.",
      });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number.",
      });
    }

    if (!["hour", "day", "job"].includes(priceUnit)) {
      return res.status(400).json({
        success: false,
        message: "Price unit must be hour, day, or job.",
      });
    }

    if (image !== undefined && typeof image !== "string") {
      return res.status(400).json({
        success: false,
        message: "Image must be a URL or text value.",
      });
    }

    const service = await Service.create({
      title: title.trim(),
      category,
      description: description.trim(),
      price: parsedPrice,
      priceUnit,
      location: location.trim(),
      image: image || "",
      provider: user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid service details.",
        error: error.message,
      });
    }

    console.error("Create service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating service.",
    });
  }
};

// ============================================
// 2. GET PUBLICLY AVAILABLE SERVICES
// ============================================
exports.getServices = async (req, res) => {
  try {
    const { category, search, location } = req.query;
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

    if (typeof location === "string" && location.trim()) {
      filter.location = {
        $regex: escapeRegex(location.trim()),
        $options: "i",
      };
    }

    if (typeof search === "string" && search.trim()) {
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

    // Only show services from active, approved providers.
    const approvedProviders = await User.find({
      role: "provider",
      isActive: true,
      providerApproved: true,
    }).select("_id");

    filter.provider = {
      $in: approvedProviders.map((provider) => provider._id),
    };

    const services = await Service.find(filter)
      .populate("provider", "name location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("Get services error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching services.",
    });
  }
};

// ============================================
// 3. GET PROVIDER'S OWN SERVICES
// ============================================
exports.getMyServices = async (req, res) => {
  try {
    const user = await getApprovedProvider(getUserId(req));

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Only active, approved providers can view their services.",
      });
    }

    const services = await Service.find({
      provider: user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error("Get my services error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching your services.",
    });
  }
};

// ============================================
// 4. UPDATE OWN SERVICE
// ============================================
exports.updateService = async (req, res) => {
  try {
    const user = await getApprovedProvider(getUserId(req));

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Only active, approved providers can update services.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const allowedFields = [
      "title",
      "category",
      "description",
      "price",
      "priceUnit",
      "location",
      "image",
      "isAvailable",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid service field to update.",
      });
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title cannot be empty.",
      });
    }

    if (
      updates.category !== undefined &&
      !["equipment", "labour"].includes(updates.category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service category.",
      });
    }

    if (
      updates.description !== undefined &&
      (typeof updates.description !== "string" ||
        !updates.description.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Description cannot be empty.",
      });
    }

    if (updates.price !== undefined) {
      const parsedPrice = Number(updates.price);

      if (
        updates.price === "" ||
        !Number.isFinite(parsedPrice) ||
        parsedPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number.",
        });
      }

      updates.price = parsedPrice;
    }

    if (
      updates.priceUnit !== undefined &&
      !["hour", "day", "job"].includes(updates.priceUnit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price unit must be hour, day, or job.",
      });
    }

    if (
      updates.location !== undefined &&
      (typeof updates.location !== "string" || !updates.location.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Location cannot be empty.",
      });
    }

    if (
      updates.image !== undefined &&
      typeof updates.image !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Image must be a URL or text value.",
      });
    }

    if (
      updates.isAvailable !== undefined &&
      typeof updates.isAvailable !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be true or false.",
      });
    }

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    if (updates.description !== undefined) {
      updates.description = updates.description.trim();
    }

    if (updates.location !== undefined) {
      updates.location = updates.location.trim();
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: req.params.id,
        provider: user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or you do not own this service.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid service details.",
        error: error.message,
      });
    }

    console.error("Update service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating service.",
    });
  }
};

// ============================================
// 5. DELETE OWN SERVICE
// ============================================
exports.deleteService = async (req, res) => {
  try {
    const user = await getApprovedProvider(getUserId(req));

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Only active, approved providers can delete services.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    // Do not delete a service that has pending or accepted bookings.
    const activeBooking = await require("../models/BookingRequest").exists({
      service: req.params.id,
      status: { $in: ["pending", "accepted"] },
    });

    if (activeBooking) {
      return res.status(409).json({
        success: false,
        message: "This service has active bookings and cannot be deleted.",
      });
    }

    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      provider: user._id,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or you do not own this service.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting service.",
    });
  }
};
