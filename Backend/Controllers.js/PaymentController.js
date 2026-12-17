const Payment = require("../models/Payment");
const BookingRequest = require("../models/BookingRequest");


const createDummyPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod } = req.body;

    if (!bookingId) {
      return res.status(400).json({
        message: "Booking ID is required.",
      });
    }

    const allowedMethods = ["UPI", "Card", "Net Banking", "Wallet"];

    if (paymentMethod && !allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method.",
      });
    }

    const booking = await BookingRequest.findOne({
      _id: bookingId,
      farmer: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found for this farmer.",
      });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        message: "Only accepted bookings can be paid for.",
      });
    }

    const amount = Number(booking.totalPrice);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "The booking has an invalid payment amount.",
      });
    }

    let payment = await Payment.findOne({
      booking: booking._id,
    });

    if (payment && payment.paymentStatus === "paid") {
      return res.status(409).json({
        message: "This booking has already been paid for.",
        payment,
      });
    }

    if (!payment) {
      payment = new Payment({
        booking: booking._id,
        farmer: booking.farmer,
        provider: booking.provider,
        amount,
        paymentMethod: paymentMethod || "UPI",
        paymentStatus: "pending",
      });
    } else {
      payment.farmer = booking.farmer;
      payment.provider = booking.provider;
      payment.amount = amount;
      payment.paymentMethod = paymentMethod || "UPI";
      payment.paymentStatus = "pending";
      payment.transactionId = undefined;
      payment.paidAt = null;
    }

    await payment.save();

    return res.status(201).json({
      message: "Dummy payment created. Complete the demo checkout.",
      payment,
    });
  } catch (error) {
    console.error("Create dummy payment error:", error);

    return res.status(500).json({
      message: "Unable to create payment.",
      error: error.message,
    });
  }
};

// ============================================
// 2. CONFIRM DUMMY PAYMENT
// ============================================
const confirmDummyPayment = async (req, res) => {
  try {
    const { paymentId, simulateStatus } = req.body;

    if (!paymentId) {
      return res.status(400).json({
        message: "Payment ID is required.",
      });
    }

    if (!["paid", "failed"].includes(simulateStatus)) {
      return res.status(400).json({
        message: "Payment status must be paid or failed.",
      });
    }

    const payment = await Payment.findOne({
      _id: paymentId,
      farmer: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found.",
      });
    }

    if (payment.paymentStatus === "paid") {
      return res.status(409).json({
        message: "This payment is already confirmed.",
        payment,
      });
    }

    const booking = await BookingRequest.findById(payment.booking);

    if (!booking || booking.status !== "accepted") {
      return res.status(400).json({
        message: "The booking is no longer eligible for payment.",
      });
    }

    // Ensure the payment is associated with the booking's actual provider.
    if (
      String(payment.provider) !== String(booking.provider) ||
      String(payment.farmer) !== String(booking.farmer)
    ) {
      return res.status(400).json({
        message: "Payment details do not match the booking.",
      });
    }

    // DEMO ONLY: client-controlled status is not secure for real payments.
    payment.paymentStatus = simulateStatus;
    payment.transactionId =
      `DUMMY_${Date.now()}_${payment._id.toString().slice(-6)}`;

    payment.paidAt =
      simulateStatus === "paid" ? new Date() : null;

    await payment.save();

    return res.status(200).json({
      message:
        simulateStatus === "paid"
          ? "Dummy payment successful."
          : "Dummy payment failed.",
      payment,
    });
  } catch (error) {
    console.error("Confirm dummy payment error:", error);

    return res.status(500).json({
      message: "Unable to confirm payment.",
      error: error.message,
    });
  }
};

// ============================================
// 3. GET FARMER PAYMENT HISTORY
// ============================================
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      farmer: req.user._id,
    })
      .populate("booking")
      .populate("provider", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get farmer payments error:", error);

    return res.status(500).json({
      message: "Unable to fetch payments.",
      error: error.message,
    });
  }
};

// ============================================
// 4. GET PROVIDER PAYMENT HISTORY
// ============================================
const getProviderPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      provider: req.user._id,
    })
      .populate("booking")
      .populate("farmer", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get provider payments error:", error);

    return res.status(500).json({
      message: "Unable to fetch provider payments.",
      error: error.message,
    });
  }
};

// ============================================
// 5. GET PROVIDER EARNINGS SUMMARY
// ============================================
const getProviderEarnings = async (req, res) => {
  try {
    // Only successful payments contribute to earnings.
    const payments = await Payment.find({
      provider: req.user._id,
      paymentStatus: "paid",
    })
      .populate("booking")
      .populate("farmer", "name email phone")
      .sort({ paidAt: -1, createdAt: -1 });

    const totalEarnings = payments.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    return res.status(200).json({
      totalEarnings,
      successfulPayments: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get provider earnings error:", error);

    return res.status(500).json({
      message: "Unable to fetch provider earnings.",
      error: error.message,
    });
  }
};

module.exports = {
  createDummyPayment,
  confirmDummyPayment,
  getMyPayments,
  getProviderPayments,
  getProviderEarnings,
};
