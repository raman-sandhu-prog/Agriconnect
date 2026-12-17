import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Pages/Home";
import Login from "./Pages/Auth/login";
import Register from "./Pages/Auth/Register";
import VerifyOTP from "./Pages/Auth/VerifyOTP";

// Farmer pages
import FarmerDashboard from "./Pages/Farmer/Dashboard";
import FarmerServices from "./Pages/Farmer/farmerServices";
import ServiceDetails from "./Pages/Farmer/ServicesDetails";
import FarmerBookings from "./Pages/Farmer/FarmerBookings";
import FarmerProfile from "./Pages/Farmer/FarmerProfille";
import FarmerPayments from "./Pages/Farmer/Payments.jsx";
import AgricultureAssistant from "./Pages/Farmer/AgricultureAssistant";
import CropDiseaseHelp from "./Pages/Farmer/CropDiseaseHelp";
import MandiPriceDashboard from "./Pages/Farmer/MandiPriceDashboard";

// Provider pages
import ProviderDashboard from "./Pages/Provider/Dashboard";
import Services from "./Pages/Provider/Services";
import ProviderBookings from "./Pages/Provider/Bookings";
import ProviderEarnings from "./Pages/Provider/Earnings";
import ProviderProfile from "./Pages/Provider/Profile.jsx";
import ProviderNotifications from "./Pages/Provider/Notifications.jsx";

// Admin pages
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import ManageUsers from "./Pages/Admin/ManageUsers";
import ProviderApprovals from "./Pages/Admin/ProviderApprovals";
import ManageServices from "./Pages/Admin/ManageServices";
import ManageBookings from "./Pages/Admin/ManageBookings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />

        {/* Farmer dashboard and pages */}
        <Route
          path="/farmer/dashboard"
          element={<FarmerDashboard />}
        />

        <Route
          path="/farmer/services"
          element={<FarmerServices />}
        />

        <Route
          path="/farmer/services/:id"
          element={<ServiceDetails />}
        />

        <Route
          path="/farmer/bookings"
          element={<FarmerBookings />}
        />

        <Route
          path="/farmer/profile"
          element={<FarmerProfile />}
        />

        <Route
          path="/farmer/payments"
          element={<FarmerPayments />}
        />

        {/* Agriculture Assistant */}
        <Route
          path="/farmer/assistant"
          element={<AgricultureAssistant />}
        />

        <Route
          path="/farmer/crop-disease-help"
          element={<CropDiseaseHelp />}
        />

        <Route
          path="/farmer/mandi-prices"
          element={<MandiPriceDashboard />}
        />

        {/* Provider dashboard and pages */}
        <Route
          path="/provider/Dashboard"
          element={<ProviderDashboard />}
        />

        <Route
          path="/provider/services"
          element={<Services />}
        />

        <Route
          path="/provider/bookings"
          element={<ProviderBookings />}
        />

        <Route
          path="/provider/earnings"
          element={<ProviderEarnings />}
        />

        <Route
          path="/provider/profile"
          element={<ProviderProfile />}
        />

        <Route
          path="/provider/notifications"
          element={<ProviderNotifications />}
        />

        {/* Admin dashboard and pages */}
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/providers"
          element={<ProviderApprovals />}
        />

        <Route
          path="/admin/users"
          element={<ManageUsers />}
        />

        <Route
          path="/admin/services"
          element={<ManageServices />}
        />

        <Route
          path="/admin/bookings"
          element={<ManageBookings />}
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={
            <div className="container text-center py-5">
              <h2>404 - Page Not Found</h2>
              <a href="/" className="btn btn-success mt-3">
                Back to Home
              </a>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;