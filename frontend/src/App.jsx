import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { LandingPage } from "./pages/LandingPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";
import { ManufacturerDashboard } from "./pages/ManufacturerDashboard.jsx";
import { DistributorDashboard } from "./pages/DistributorDashboard.jsx";
import { RetailerDashboard } from "./pages/RetailerDashboard.jsx";
import { VerifyPage } from "./pages/VerifyPage.jsx";
import { Navbar } from "./components/Navbar.jsx";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-10 pt-6">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard/manufacturer"
            element={
              <ProtectedRoute allowedRoles={["MANUFACTURER"]}>
                <ManufacturerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/distributor"
            element={
              <ProtectedRoute allowedRoles={["DISTRIBUTOR"]}>
                <DistributorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/retailer"
            element={
              <ProtectedRoute allowedRoles={["RETAILER"]}>
                <RetailerDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/verify" element={<VerifyPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

