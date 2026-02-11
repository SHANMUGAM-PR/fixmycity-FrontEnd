import { Routes, Route, Navigate } from "react-router-dom";

// Auth
import Login from "../features/auth/Login";
import Register from "../features/auth/Register";

// Citizen
import CitizenLayout from "../layouts/CitizenLayout";
import Home from "../pages/Home";
import CreateComplaint from "../pages/CreateComplaint";
import TrackComplaint from "../pages/TrackComplaint";

// Officer
import OfficerLayout from "../layouts/OfficerLayout";
import OfficerHome from "../pages/officer/OfficerHome";
import ViewComplaints from "../pages/officer/ViewComplaints";
import ComplaintDetails from "../pages/officer/ComplaintDetails";
import OfficerProfile from "../pages/officer/OfficerProfile";

export default function RoutesConfig() {
  return (
    <Routes>
      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Citizen Routes */}
      <Route element={<CitizenLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/complaint" element={<CreateComplaint />} />
        <Route path="/track" element={<TrackComplaint />} />
      </Route>

      {/* Officer Routes */}
      <Route path="/officer" element={<OfficerLayout />}>
        <Route path="home" element={<OfficerHome />} />
        <Route path="complaints" element={<ViewComplaints />} />
        <Route path="complaints/:id" element={<ComplaintDetails />} />
        <Route path="profile" element={<OfficerProfile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
