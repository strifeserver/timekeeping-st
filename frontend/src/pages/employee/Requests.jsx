import React, { useState, useEffect } from "react";
import { leavesApi, shiftsApi } from "../../services/apiClient";
import { motion, AnimatePresence } from "framer-motion";
import { AtelierSwal, Toast } from "../../utils/swalCustom";

const CATEGORIES = [
  { id: "leave", label: "Leave Request", icon: "vacation" },
  { id: "shift", label: "Change Shift Request", icon: "event_repeat" },
  {
    id: "time",
    label: "Forgot/Change Time Request",
    icon: "history_toggle_off",
  },
];

const Requests = () => {
  const [leaves, setLeaves] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState("leave");

  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    reason: "",
    type: "Sick",
    targetShiftId: "",
    targetDate: "",
    newTimeIn: "",
    newTimeOut: "",
  });

  useEffect(() => {
    fetchLeaves();
    fetchTemplates();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await leavesApi.getLeaves();
      setLeaves(res.data || []);
    } catch (err) {
      console.error("Failed to fetch leaves", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await shiftsApi.getTemplates();
      setTemplates(res.data || []);
    } catch (err) {
      console.error("Failed to fetch templates", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let finalReason = "";
      let apiData = {
        status: "pending",
      };

      if (category === "leave") {
        finalReason = `[LEAVE] ${formData.type}: ${formData.reason}`;
        apiData.start_date = formData.startDate;
        apiData.end_date = formData.endDate;
      } else if (category === "shift") {
        const selectedShift = templates.find(
          (t) => t.id === formData.targetShiftId,
        );
        finalReason = `[SHIFT CHANGE] Target Shift: ${selectedShift?.name || "Unknown"}. Justification: ${formData.reason}`;
        apiData.start_date = formData.targetDate;
        apiData.end_date = formData.targetDate;
      } else if (category === "time") {
        finalReason = `[TIME CORRECTION] New Times: ${formData.newTimeIn} - ${formData.newTimeOut}. Justification: ${formData.reason}`;
        apiData.start_date = formData.targetDate;
        apiData.end_date = formData.targetDate;
      }

      apiData.reason = finalReason;

      await leavesApi.requestLeave(apiData);

      setShowModal(false);
      setFormData({
        startDate: "",
        endDate: "",
        reason: "",
        type: "Sick",
        targetShiftId: "",
        targetDate: "",
        newTimeIn: "",
        newTimeOut: "",
      });
      fetchLeaves();
      Toast.fire({ icon: "success", title: "Operational Request Submitted" });
    } catch (err) {
      AtelierSwal.fire({
        icon: "error",
        title: "Submission Failed",
        text: err.response?.data?.error || err.message,
      });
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
          <h2 className="atelier-title-hero">Operational Requests</h2>
          <p className="atelier-subtitle">
            Synchronize your personnel dynamics and workforce movements
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary bg-organic-gradient"
          style={{
            padding: "14px 28px",
            boxShadow: "0 8px 24px rgba(76, 175, 80, 0.2)",
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: "1.4rem" }}
          >
            add_circle
          </span>
          New Request
        </button>
      </header>

      <div className="atelier-card-grid" style={{ marginBottom: "32px" }}>
        <div
          className="atelier-panel"
          style={{ padding: "24px", textAlign: "center" }}
        >
          <p className="atelier-label">Operational Stability</p>
          <h3 className="atelier-title-hero" style={{ fontSize: "2.5rem" }}>
            100%
          </h3>
          <p className="atelier-subtitle" style={{ fontSize: "0.75rem" }}>
            Platform Reliability
          </p>
        </div>
        <div
          className="atelier-panel"
          style={{ padding: "24px", textAlign: "center" }}
        >
          <p className="atelier-label">Pending Reviews</p>
          <h3
            className="atelier-title-hero"
            style={{ fontSize: "2.5rem", color: "var(--secondary)" }}
          >
            {leaves.filter((l) => l.status === "pending").length}
          </h3>
          <p className="atelier-subtitle" style={{ fontSize: "0.75rem" }}>
            Active Management Load
          </p>
        </div>
      </div>

      <div className="atelier-panel atelier-table-wrapper">
        <div
          className="flex-between"
          style={{
            padding: "24px",
            borderBottom: "1px solid var(--outline-variant)",
            backgroundColor: "var(--surface-container-low)",
          }}
        >
          <h4 style={{ fontWeight: 800 }}>Request Registry</h4>
          <span className="atelier-label" style={{ fontSize: "0.8rem" }}>
            {leaves.length} Organizational Records
          </span>
        </div>

        {loading ? (
          <div className="flex-center" style={{ padding: "60px" }}>
            Synchronizing History...
          </div>
        ) : leaves.length === 0 ? (
          <div
            className="flex-center"
            style={{
              padding: "80px",
              flexDirection: "column",
              backgroundColor: "var(--surface-container-lowest)",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "3rem", opacity: 0.1, marginBottom: "20px" }}
            >
              inbox
            </span>
            <p className="atelier-subtitle">No Operational Requests Recorded</p>
          </div>
        ) : (
          <table className="atelier-table">
            <thead>
              <tr>
                <th>Classification / Timeline</th>
                <th>Justification Payload</th>
                <th style={{ textAlign: "right" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave, i) => (
                <tr key={leave.id}>
                  <td>
                    <p style={{ fontWeight: 800, fontSize: "0.9rem" }}>
                      {leave.reason.split("]")[0]}]
                    </p>
                    <p
                      className="atelier-subtitle"
                      style={{ fontSize: "0.75rem" }}
                    >
                      {new Date(leave.start_date).toLocaleDateString()}
                      {leave.start_date !== leave.end_date &&
                        ` → ${new Date(leave.end_date).toLocaleDateString()}`}
                    </p>
                  </td>
                  <td
                    className="atelier-subtitle"
                    style={{ fontSize: "0.85rem" }}
                  >
                    {leave.reason.includes("]")
                      ? leave.reason.split("]").slice(1).join("]").trim()
                      : leave.reason}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span
                      className={`atelier-badge ${leave.status === "approved" ? "badge-primary" : leave.status === "rejected" ? "badge-error" : "badge-secondary"}`}
                    >
                      {leave.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                backdropFilter: "blur(4px)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="atelier-panel"
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "600px",
                padding: "40px",
              }}
            >
              <header style={{ marginBottom: "32px" }}>
                <h3
                  className="atelier-title-hero"
                  style={{ fontSize: "1.8rem", color: "var(--primary)" }}
                >
                  Request Terminal
                </h3>
                <p className="atelier-subtitle">
                  Select the classification for your operational request
                </p>
              </header>

              <div
                className="atelier-card-grid"
                style={{
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "12px",
                  marginBottom: "32px",
                }}
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`flex-center`}
                    style={{
                      flexDirection: "column",
                      gap: "8px",
                      padding: "16px",
                      borderRadius: "16px",
                      border:
                        category === cat.id
                          ? "2px solid var(--primary)"
                          : "1px solid var(--outline-variant)",
                      backgroundColor:
                        category === cat.id
                          ? "var(--primary-container)"
                          : "transparent",
                      transition: "all 0.2s",
                    }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{
                        color:
                          category === cat.id ? "var(--primary)" : "inherit",
                      }}
                    >
                      {cat.icon}
                    </span>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 900,
                        textTransform: "uppercase",
                        color:
                          category === cat.id ? "var(--primary)" : "inherit",
                      }}
                    >
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {category === "leave" && (
                  <>
                    <div
                      className="atelier-card-grid"
                      style={{ gridTemplateColumns: "1fr 1fr" }}
                    >
                      <div className="atelier-input-group">
                        <label className="atelier-label">START DATE</label>
                        <input
                          type="date"
                          required
                          value={formData.startDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              startDate: e.target.value,
                            })
                          }
                          className="atelier-input"
                        />
                      </div>
                      <div className="atelier-input-group">
                        <label className="atelier-label">END DATE</label>
                        <input
                          type="date"
                          required
                          value={formData.endDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              endDate: e.target.value,
                            })
                          }
                          className="atelier-input"
                        />
                      </div>
                    </div>
                    <div className="atelier-input-group">
                      <label className="atelier-label">
                        LEAVE CLASSIFICATION
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({ ...formData, type: e.target.value })
                        }
                        className="atelier-input"
                      >
                        <option>Sick</option>
                        <option>Vacation</option>
                        <option>Emergency</option>
                        <option>Personal</option>
                      </select>
                    </div>
                  </>
                )}

                {category === "shift" && (
                  <>
                    <div className="atelier-input-group">
                      <label className="atelier-label">TARGET DATE</label>
                      <input
                        type="date"
                        required
                        value={formData.targetDate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            targetDate: e.target.value,
                          })
                        }
                        className="atelier-input"
                      />
                    </div>
                    <div className="atelier-input-group">
                      <label className="atelier-label">
                        REQUESTED SHIFT BLUEPRINT
                      </label>
                      <select
                        required
                        value={formData.targetShiftId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            targetShiftId: e.target.value,
                          })
                        }
                        className="atelier-input"
                      >
                        <option value="">Select Blueprint...</option>
                        {templates.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.start_time.substring(0, 5)} -{" "}
                            {t.end_time.substring(0, 5)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {category === "time" && (
                  <>
                    <div className="atelier-input-group">
                      <label className="atelier-label">CORRECTION DATE</label>
                      <input
                        type="date"
                        required
                        value={formData.targetDate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            targetDate: e.target.value,
                          })
                        }
                        className="atelier-input"
                      />
                    </div>
                    <div
                      className="atelier-card-grid"
                      style={{ gridTemplateColumns: "1fr 1fr" }}
                    >
                      <div className="atelier-input-group">
                        <label className="atelier-label">ACTUAL TIME IN</label>
                        <input
                          type="time"
                          required
                          value={formData.newTimeIn}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              newTimeIn: e.target.value,
                            })
                          }
                          className="atelier-input"
                        />
                      </div>
                      <div className="atelier-input-group">
                        <label className="atelier-label">ACTUAL TIME OUT</label>
                        <input
                          type="time"
                          required
                          value={formData.newTimeOut}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              newTimeOut: e.target.value,
                            })
                          }
                          className="atelier-input"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="atelier-input-group">
                  <label className="atelier-label">
                    JUSTIFICATION / DETAILS
                  </label>
                  <textarea
                    rows="3"
                    value={formData.reason}
                    onChange={(e) =>
                      setFormData({ ...formData, reason: e.target.value })
                    }
                    className="atelier-input"
                    placeholder="Please provide operational context..."
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", padding: "18px", fontWeight: 900 }}
                >
                  Submit Personnel Request
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Requests;
