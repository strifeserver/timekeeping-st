import React, { useState } from "react";
import { adminApi } from "../services/apiClient";
import { motion } from "framer-motion";
import { AtelierSwal, Toast } from "../utils/swalCustom";
import { useConfig } from "../context/ConfigContext";

const Settings = ({ user }) => {
  const { adminTitle, brandName, updateConfig } = useConfig();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [localAdminTitle, setLocalAdminTitle] = useState(adminTitle);
  const [localBrandName, setLocalBrandName] = useState(brandName);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return AtelierSwal.fire({
        icon: "error",
        title: "Mismatch",
        text: "Passwords do not match.",
      });
    }
    try {
      await adminApi.resetPassword(user.id, password);
      setPassword("");
      setConfirmPassword("");
      Toast.fire({ icon: "success", title: "Security Key Updated" });
    } catch (err) {
      AtelierSwal.fire({
        icon: "error",
        title: "Update Failed",
        text: err.message,
      });
    }
  };

  const handleUpdateBranding = (e) => {
    e.preventDefault();
    updateConfig({ adminTitle: localAdminTitle, brandName: localBrandName });
    Toast.fire({ icon: "success", title: "Identity Updated" });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="atelier-page-root"
    >
      <header>
        <h2 className="atelier-title-hero">System Settings</h2>
        <p className="atelier-subtitle">
          Manage your identity and security preferences
        </p>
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
              style={{ width: "80px", height: "80px", borderRadius: "24px" }}
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=random&size=128`}
            />
            <div>
              <h3 style={{ fontWeight: 900 }}>{user.full_name}</h3>
              <p className="atelier-subtitle" style={{ fontSize: "0.9rem" }}>
                {user.email}
              </p>
              <span
                className="atelier-badge badge-primary"
                style={{ marginTop: "8px" }}
              >
                {user.role}
              </span>
            </div>
          </div>

          <div
            className="space-y-6"
            style={{
              borderTop: "1px solid var(--outline-variant)",
              paddingTop: "32px",
            }}
          >
            <h4
              style={{
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span className="material-symbols-outlined">security</span>
              Security Terminal
            </h4>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="atelier-input-group">
                <label className="atelier-label">NEW SECURITY KEY</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="atelier-input"
                />
              </div>
              <div className="atelier-input-group">
                <label className="atelier-label">CONFIRM KEY</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="atelier-input"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", padding: "16px", marginTop: "12px" }}
              >
                Override Security Key
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          {user.role === "admin" && (
            <div className="atelier-panel" style={{ padding: "40px" }}>
              <h4
                style={{
                  fontWeight: 800,
                  marginBottom: "24px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span className="material-symbols-outlined">palette</span>
                Branding Terminal
              </h4>
              <form onSubmit={handleUpdateBranding} className="space-y-4">
                <div className="atelier-input-group">
                  <label className="atelier-label">ADMIN DASHBOARD TITLE</label>
                  <input
                    type="text"
                    required
                    value={localAdminTitle}
                    onChange={(e) => setLocalAdminTitle(e.target.value)}
                    className="atelier-input"
                  />
                </div>
                <div className="atelier-input-group">
                  <label className="atelier-label">MAIN BRAND NAME</label>
                  <input
                    type="text"
                    required
                    value={localBrandName}
                    onChange={(e) => setLocalBrandName(e.target.value)}
                    className="atelier-input"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", padding: "16px", marginTop: "12px" }}
                >
                  Commit Branding Overrides
                </button>
              </form>
            </div>
          )}

          <div
            className="atelier-panel"
            style={{ padding: "40px", opacity: 0.6 }}
          >
            <h4 style={{ fontWeight: 800, marginBottom: "16px" }}>
              Environment Information
            </h4>
            <div
              style={{
                padding: "20px",
                backgroundColor: "var(--surface-container-low)",
                borderRadius: "16px",
                fontSize: "0.8rem",
                fontFamily: "monospace",
              }}
            >
              <p>Platform: Organic Atelier v2.4</p>
              <p>Runtime: robust-node-v20</p>
              <p>Identity Hash: {user.id.substring(0, 8)}...</p>
            </div>
            <p
              className="atelier-subtitle"
              style={{ marginTop: "24px", fontSize: "0.85rem" }}
            >
              These parameters are managed by the Atelier core and cannot be
              modified via this terminal.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
