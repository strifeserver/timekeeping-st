import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useConfig } from "../context/ConfigContext";

const employeeNav = [
  { label: "Overview", path: "/", icon: "dashboard" },
  { label: "Attendance", path: "/attendance", icon: "history_edu" },
  { label: "Requests", path: "/requests", icon: "pending_actions" },
  { label: "Account", path: "/account", icon: "person" },
  { label: "Settings", path: "/settings", icon: "settings" },
];

const adminNav = [
  { label: "Overview", path: "/", icon: "dashboard" },
  { label: "Employee", path: "/employees", icon: "groups" },
  { label: "Shifts", path: "/shifts", icon: "calendar_view_week" },
  { label: "Requests", path: "/requests", icon: "pending_actions" },
  { label: "Account", path: "/account", icon: "person" },
  { label: "Settings", path: "/settings", icon: "settings" },
];

const Sidebar = ({ user, onLogout }) => {
  const location = useLocation();
  const { brandName } = useConfig();
  const isActive = (path) => location.pathname === path;
  const navItems = user.role === "admin" ? adminNav : employeeNav;

  return (
    <aside className="atelier-sidebar atelier-panel">
      <div
        className="flex-center"
        style={{
          justifyContent: "flex-start",
          gap: "12px",
          padding: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div
          className="flex-center"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            backgroundColor: "var(--primary-container)",
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{
              color: "var(--primary)",
              fontVariationSettings: "'FILL' 1",
            }}
          >
            pets
          </span>
        </div>
        <div>
          <h1
            style={{
              fontSize: "1.1rem",
              fontWeight: 900,
              color: "var(--on-primary-container)",
              lineHeight: 1,
            }}
          >
            {brandName}
          </h1>
          <p
            className="atelier-label"
            style={{
              fontSize: "10px",
              marginTop: "4px",
              color: "var(--on-surface-variant)",
            }}
          >
            Timekeeping
          </p>
        </div>
      </div>

      <nav className="atelier-nav-list">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`atelier-nav-link ${isActive(item.path) ? "active" : ""}`}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: "20px",
                fontVariationSettings: isActive(item.path)
                  ? "'FILL' 1"
                  : "'FILL' 0",
              }}
            >
              {item.icon}
            </span>
            <span style={{ fontSize: "0.9rem" }}>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="atelier-sidebar-footer">
        <div
          className="flex-between"
          style={{ padding: "8px 12px", marginBottom: "12px" }}
        >
          <div className="flex-center" style={{ gap: "12px" }}>
            <img
              style={{ width: "32px", height: "32px", borderRadius: "10px" }}
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=random`}
            />
            <div>
              <p style={{ fontSize: "0.8rem", fontWeight: 900 }}>
                {user.full_name?.split(" ")[0]}
              </p>
              <div
                className="atelier-badge"
                style={{
                  fontSize: "10px",
                  padding: "2px 6px",
                  marginTop: "2px",
                  backgroundColor: "var(--primary-container)",
                  color: "var(--primary)",
                }}
              >
                {user.role}
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="btn"
            style={{
              padding: "8px",
              minWidth: "auto",
              backgroundColor: "transparent",
              boxShadow: "none",
              border: "none",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "20px", color: "var(--error)" }}
            >
              logout
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
};

const BottomNav = ({ user }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const navItems = user.role === "admin" ? adminNav : employeeNav;

  return (
    <nav className="atelier-bottom-nav visible-mobile">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`atelier-bottom-link ${isActive(item.path) ? "active" : ""}`}
        >
          <span
            className="material-symbols-outlined"
            style={{
              fontVariationSettings: isActive(item.path) ? "'FILL' 1" : "",
            }}
          >
            {item.icon}
          </span>
          <span
            style={{
              fontSize: "10px",
              fontWeight: 700,
              textTransform: "uppercase",
              marginTop: "4px",
            }}
          >
            {item.label}
          </span>
          {isActive(item.path) && (
            <motion.div
              layoutId="bottomBubble"
              className="atelier-nav-bubble"
            />
          )}
        </Link>
      ))}
    </nav>
  );
};

const Layout = ({ user, onLogout, children }) => {
  return (
    <div className="atelier-layout-root">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="atelier-main-content">
        <header className="atelier-header">
          <div>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                color: "var(--on-primary-container)",
                letterSpacing: "-0.025em",
              }}
            >
              {user.role === "admin"
                ? "Employee Management"
                : "Employee Dashboard"}
            </h2>
            <p className="atelier-subtitle" style={{ fontSize: "0.875rem" }}>
              Welcome back, {user.full_name?.split(" ")[0]}.
            </p>
          </div>
          <div className="flex-center" style={{ gap: "1rem" }}>
            <button
              className="btn"
              style={{
                padding: "8px",
                minWidth: "auto",
                background: "transparent",
                boxShadow: "none",
                border: "none",
              }}
            >
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <img
              alt="User"
              className="atelier-user-avatar"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=d2eca2&color=43581f`}
            />
          </div>
        </header>
        <div className="atelier-main-container">{children}</div>
      </main>
      <BottomNav user={user} />
    </div>
  );
};

export default Layout;
