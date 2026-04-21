import React, { useState } from "react";
import { supabase } from "../services/supabaseClient";
import { motion } from "framer-motion";

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Fetch profile to get role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        throw new Error(
          "Associated profile not found. Please contact an admin.",
        );
      }

      const userData = {
        id: data.user.id,
        email: data.user.email,
        role: profile.role,
        fullName: profile.full_name,
      };

      localStorage.setItem("user", JSON.stringify(userData));
      onLogin(userData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "var(--surface-container-low)",
        padding: "24px",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          backgroundColor: "var(--surface-container-lowest)",
          padding: "40px",
          borderRadius: "var(--radius-lg)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.05)",
          width: "100%",
          maxWidth: "440px",
          border: "1px solid var(--outline-variant)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              backgroundColor: "var(--primary-container)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "20px",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: "32px",
                color: "var(--primary)",
                fontVariationSettings: "'FILL' 1",
              }}
            >
              pets
            </span>
          </div>
          <h1
            style={{
              fontSize: "2.25rem",
              fontWeight: 900,
              letterSpacing: "-0.05em",
              color: "var(--primary)",
              marginBottom: "8px",
            }}
          >
            Paws & Personnel
          </h1>
          <p
            style={{
              color: "var(--on-surface-variant)",
              fontWeight: 600,
              fontSize: "0.9rem",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
            }}
          >
            The Organic Atelier
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: "20px" }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "var(--on-surface-variant)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              style={{
                width: "100%",
                padding: "14px 20px",
                borderRadius: "var(--radius-default)",
                border: "2px solid var(--surface-container-high)",
                backgroundColor: "var(--surface-container-low)",
                fontSize: "1rem",
                fontFamily: "inherit",
                outline: "none",
                transition: "var(--transition-cubic)",
              }}
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@atelier.com"
              required
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "0.8rem",
                fontWeight: 700,
                color: "var(--on-surface-variant)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Password
            </label>
            <input
              type="password"
              style={{
                width: "100%",
                padding: "14px 20px",
                borderRadius: "var(--radius-default)",
                border: "2px solid var(--surface-container-high)",
                backgroundColor: "var(--surface-container-low)",
                fontSize: "1rem",
                fontFamily: "inherit",
                outline: "none",
                transition: "var(--transition-cubic)",
              }}
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "var(--error-container)",
                color: "white",
                padding: "12px",
                borderRadius: "var(--radius-default)",
                fontSize: "0.85rem",
                textAlign: "center",
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary bg-organic-gradient"
            style={{
              marginTop: "12px",
              padding: "18px",
              fontSize: "1.1rem",
              boxShadow: "0 4px 12px rgba(76, 175, 80, 0.2)",
            }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Enter Atelier"}
          </button>
        </form>

        <style>{`
          .login-input:focus {
            border-color: var(--primary) !important;
            background-color: white !important;
            box-shadow: 0 0 0 4px var(--primary-container);
          }
        `}</style>
      </motion.div>
    </div>
  );
};

export default Login;
