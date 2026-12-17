
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const paymentRoutes = require("./routes/PaymentRoutes");
const aiAssistantRoutes = require("./routes/aiAssistantRoutes");
const cropDiseaseRoutes = require("./routes/cropDiseaseRoutes");
const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/farmer", farmerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai-assistant", aiAssistantRoutes);
app.use("/api/crop-disease", cropDiseaseRoutes);
// Home route
app.get("/", (req, res) => {
  res.json({ message: "AgriConnect Backend is Running" });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`AgriConnect server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
