const API_URL = "http://localhost:5000/api/farmer";

// Get the saved authentication token
const getToken = () => {
  return localStorage.getItem("token");
};

// Common API request function
const farmerRequest = async (endpoint, options = {}) => {
  const token = getToken();

  if (!token) {
    throw new Error("Please log in again. Authentication token not found.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed.");
  }

  return data;
};

// Farmer dashboard statistics
export const getFarmerDashboard = () =>
  farmerRequest("/dashboard");

// Browse available services
export const getAvailableServices = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return farmerRequest(`/services${query ? `?${query}` : ""}`);
};

// Get one service's details
export const getServiceDetails = (id) =>
  farmerRequest(`/services/${id}`);

// Get farmer's bookings
export const getMyBookings = () =>
  farmerRequest("/bookings");

// Create a booking
export const createBooking = (bookingData) =>
  farmerRequest("/bookings", {
    method: "POST",
    body: JSON.stringify(bookingData),
  });

// Get farmer profile
export const getFarmerProfile = () =>
  farmerRequest("/profile");

// Update farmer profile
export const updateFarmerProfile = (profileData) =>
  farmerRequest("/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
