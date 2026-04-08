import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Scarcity from "./pages/Scarcity";
import Fraud from "./pages/Fraud";
import Scheme from "./pages/Scheme"; // ✅ ADDED
import Login from "./pages/Login";
import Register from "./pages/Register";

/* ---- BUDGET MODULE ---- */
import BudgetUpload from "./pages/BudgetUpload";
import BudgetDashboard from "./pages/BudgetDashboard";
import BudgetAnalytics from "./pages/BudgetAnalytics";
import BudgetSummary from "./pages/BudgetSummary";
import BudgetDownload from "./pages/BudgetDownload";

import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, AuthContext } from "./context/AuthContext";

/* ---------------- ROUTE WRAPPER ---------------- */

function AppLayout() {
  const { role } = useContext(AuthContext);

  return (
    <>
      {/* Navbar only after login */}
      {role && <Navbar />}

      <Routes>
        {/* -------- PUBLIC ROUTES -------- */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* -------- BUDGET MODULE -------- */}
        <Route
          path="/budget/upload"
          element={
            <ProtectedRoute>
              <BudgetUpload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/budget/dashboard"
          element={
            <ProtectedRoute>
              <BudgetDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/budget/analytics"
          element={
            <ProtectedRoute>
              <BudgetAnalytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/budget/summary"
          element={
            <ProtectedRoute>
              <BudgetSummary />
            </ProtectedRoute>
          }
        />

        <Route
          path="/budget/download"
          element={
            <ProtectedRoute>
              <BudgetDownload />
            </ProtectedRoute>
          }
        />

        {/* -------- OTHER FEATURES -------- */}
        <Route
          path="/scarcity"
          element={
            <ProtectedRoute>
              <Scarcity />
            </ProtectedRoute>
          }
        />

        <Route
          path="/fraud"
          element={
            <ProtectedRoute adminOnly>
              <Fraud />
            </ProtectedRoute>
          }
        />

        {/* ✅ NEW SCHEME RECOMMENDATION ROUTE */}
        <Route
          path="/scheme"
          element={
            <ProtectedRoute>
              <Scheme />
            </ProtectedRoute>
          }
        />

        {/* -------- FALLBACK -------- */}
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  );
}

/* ---------------- APP ROOT ---------------- */

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}
