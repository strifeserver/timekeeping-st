import React, { useState } from "react";
import { authApi } from "../services/apiClient";
import { motion } from "framer-motion";
import { AtelierSwal, Toast } from "../utils/swalCustom";

const MyAccount = ({ user, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    fullName: user.full_name || "",
    email: user.email || "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password && formData.password !== formData.confirmPassword) {
      return AtelierSwal.fire({
        icon: "error",
        title: "Mismatch",
        text: "Passwords do not match.",
      });
    }

    setLoading(true);
    try {
      const updates = {
        fullName: formData.fullName,
        email: formData.email,
      };
      if (formData.password) {
        updates.password = formData.password;
      }

      const response = await authApi.updateProfile(updates);
      const updatedUser = { ...user, ...response.data };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      if (onUpdateUser) onUpdateUser(updatedUser);

      setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
      Toast.fire({ icon: "success", title: "Account Synchronized" });
    } catch (err) {
      AtelierSwal.fire({
        icon: "error",
        title: "Update Failed",
        text: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="atelier-page-root"
    >
      <header className="atelier-section-header">
        <div>
          <h2 className="atelier-title-hero">My Account</h2>
          <p className="atelier-subtitle">
            Update your personal details and password
          </p>
        </div>
      </header>

      <div className="atelier-card-grid">
        <div className="atelier-panel" style={{ padding: "40px" }}>
          <div
            className="flex-center"
            style={{
              justifyContent: "flex-start",
              gap: "24px",
              marginBottom: "40px",
            }}
          >
            <img
              style={{ width: "100px", height: "100px", borderRadius: "32px" }}
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=random&size=128`}
              alt="Avatar"
            />
            <div>
              <h3 style={{ fontWeight: 900, fontSize: "1.5rem" }}>
                {user.full_name}
              </h3>
              <p className="atelier-subtitle">{user.email}</p>
              <div
                className="flex-center"
                style={{
                  justifyContent: "flex-start",
                  gap: "8px",
                  marginTop: "12px",
                }}
              >
                <span className="atelier-badge badge-primary">{user.role}</span>
                <span className="atelier-badge badge-muted">
                  ID: {user.id.substring(0, 8)}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div
              className="atelier-card-grid"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <div className="atelier-input-group">
                <label className="atelier-label">FULL NAME</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="atelier-input"
                />
              </div>
              <div className="atelier-input-group">
                <label className="atelier-label">EMAIL ADDRESS</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="atelier-input"
                />
              </div>
            </div>

            <div
              style={{
                borderTop: "1px solid var(--outline-variant)",
                paddingTop: "32px",
              }}
            >
              <h4
                style={{
                  fontWeight: 800,
                  marginBottom: "24px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span className="material-symbols-outlined">lock</span>
                Change Password
              </h4>
              <p
                className="atelier-subtitle"
                style={{ marginBottom: "20px", fontSize: "0.85rem" }}
              >
                Only fill this in if you want to change your password.
              </p>

              <div
                className="atelier-card-grid"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <div className="atelier-input-group">
                  <label className="atelier-label">NEW PASSWORD</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="atelier-input"
                    placeholder="••••••••"
                  />
                </div>
                <div className="atelier-input-group">
                  <label className="atelier-label">CONFIRM PASSWORD</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="atelier-input"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div style={{ paddingTop: "20px" }}>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: "100%", padding: "18px", fontSize: "1rem" }}
              >
                {loading ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        <div
          className="atelier-panel"
          style={{
            padding: "40px",
            backgroundColor: "var(--surface-container-low)",
            opacity: 0.8,
          }}
        >
          <h4 style={{ fontWeight: 800, marginBottom: "20px" }}>
            Account Information
          </h4>
          <div className="space-y-4">
            <div className="flex-between">
              <span className="atelier-label">Joined On</span>
              <span style={{ fontWeight: 700 }}>
                {new Date().toLocaleDateString()}
              </span>
            </div>

            <div className="flex-between">
              <span className="atelier-label">Account Role</span>
              <span
                className="atelier-badge badge-primary"
                style={{ textTransform: "capitalize" }}
              >
                {user.role}
              </span>
            </div>
          </div>
          <div
            style={{
              marginTop: "40px",
              padding: "20px",
              borderRadius: "16px",
              backgroundColor: "var(--surface-container-highest)",
              border: "1px solid var(--outline-variant)",
            }}
          >
            <p
              className="atelier-subtitle"
              style={{ fontSize: "0.8rem", fontStyle: "italic" }}
            >
              "Keep your contact details up to date to ensure you receive
              important platform notifications."
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MyAccount;
