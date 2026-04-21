import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// Layout
import Layout from "./components/Layout";

// Shared Pages
import Login from "./pages/Login";
import Settings from "./pages/Settings";
import MyAccount from "./pages/MyAccount";

// Employee Pages
import EmployeeOverview from "./pages/employee/Overview";
import EmployeeAttendance from "./pages/employee/Attendance";
import EmployeeRequests from "./pages/employee/Requests";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEmployeeDirectory from "./pages/admin/EmployeeDirectory";
import AdminShifts from "./pages/admin/Shifts";
import AdminRequests from "./pages/admin/Requests";

import { ConfigProvider } from "./context/ConfigContext";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  if (loading) return null;

  return (
    <ConfigProvider>
      <Router>
        <AnimatePresence mode="wait">
          {!user ? (
            <Routes>
              <Route path="/login" element={<Login onLogin={setUser} />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          ) : (
            <Layout user={user} onLogout={handleLogout}>
              <Routes>
                {/* Common Routes */}
                <Route
                  path="/"
                  element={
                    user.role === "admin" ? (
                      <AdminDashboard />
                    ) : (
                      <EmployeeOverview user={user} />
                    )
                  }
                />
                <Route path="/settings" element={<Settings user={user} />} />
                <Route
                  path="/account"
                  element={<MyAccount user={user} onUpdateUser={setUser} />}
                />

                {/* Admin Exclusive Routes */}
                {user.role === "admin" ? (
                  <>
                    <Route
                      path="/employees"
                      element={<AdminEmployeeDirectory />}
                    />
                    <Route path="/shifts" element={<AdminShifts />} />
                    <Route path="/requests" element={<AdminRequests />} />
                  </>
                ) : (
                  <>
                    {/* Employee Exclusive Routes */}
                    <Route
                      path="/attendance"
                      element={<EmployeeAttendance user={user} />}
                    />
                    <Route path="/requests" element={<EmployeeRequests />} />

                    {/* Redirect admin-only routes to root for employees */}
                    <Route path="/employees" element={<Navigate to="/" />} />
                    <Route path="/shifts" element={<Navigate to="/" />} />
                  </>
                )}

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          )}
        </AnimatePresence>
      </Router>
    </ConfigProvider>
  );
}

export default App;
