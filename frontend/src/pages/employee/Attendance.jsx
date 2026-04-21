import React, { useState, useEffect } from "react";
import { logsApi, leavesApi, shiftsApi } from "../../services/apiClient";
import { motion, AnimatePresence } from "framer-motion";
import AttendanceCalendar from "../../components/shared/AttendanceCalendar";

const Attendance = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [logsRes, leavesRes, shiftsRes] = await Promise.all([
        logsApi.getLogs(),
        leavesApi.getLeaves(),
        shiftsApi.getAssignments(),
      ]);
      setLogs(logsRes.data || []);
      setLeaves(leavesRes.data || []);
      setAssignments(shiftsRes.data || []);
    } catch (err) {
      console.error("Failed to fetch attendance data", err);
    } finally {
      setLoading(false);
    }
  };

  const getLogAdherence = (log) => {
    const logDate = new Date(log.clock_in);
    const DAYS = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const dayName = DAYS[logDate.getDay()];

    const dayAssignment = assignments.find((s) => s.day_of_week === dayName);
    if (!dayAssignment) return [];

    const tags = [];
    const template = dayAssignment.shift_templates;

    const [startH, startM] = template.start_time.split(":").map(Number);
    const scheduledStart = new Date(logDate);
    scheduledStart.setHours(startH, startM, 0, 0);
    if (logDate > scheduledStart) tags.push("LATE");

    if (log.clock_out) {
      const clockOutTime = new Date(log.clock_out);
      const [endH, endM] = template.end_time.split(":").map(Number);
      const scheduledEnd = new Date(clockOutTime);
      scheduledEnd.setHours(endH, endM, 0, 0);
      if (clockOutTime < scheduledEnd) tags.push("EARLY OUT");
    }

    return tags;
  };

  if (loading)
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>
        Synchronizing History...
      </div>
    );

  const filteredLogs = logs.filter(
    (l) => filterStatus === "all" || l.status === filterStatus,
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="atelier-page-root"
    >
      <div className="atelier-section-header">
        <div>
          <h3 className="atelier-title-hero">Attendance Intelligence</h3>
          <p className="atelier-subtitle">
            Track your adherence and operational history
          </p>
        </div>
        <div
          className="atelier-panel flex-center"
          style={{
            padding: "8px",
            gap: "4px",
            borderRadius: "var(--radius-full)",
          }}
        >
          {["all", "approved", "pending"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`btn ${filterStatus === status ? "btn-primary" : "btn-secondary"}`}
              style={{
                padding: "8px 20px",
                fontSize: "0.75rem",
                border: "none",
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <AttendanceCalendar
        logs={logs}
        leaves={leaves}
        assignments={assignments}
        templates={assignments.map((a) => a.shift_templates).filter(Boolean)}
        title="Personal Attendance Blueprint"
      />

      <div className="atelier-panel atelier-table-wrapper">
        <div
          className="flex-between"
          style={{
            padding: "24px",
            borderBottom: "1px solid var(--surface-container-high)",
            backgroundColor: "var(--surface-container-low)",
          }}
        >
          <div className="atelier-label" style={{ flex: 1.5 }}>
            Date & Adherence Audit
          </div>
          <div className="atelier-label" style={{ flex: 1 }}>
            Clock In
          </div>
          <div className="atelier-label" style={{ flex: 1 }}>
            Clock Out
          </div>
          <div
            className="atelier-label"
            style={{ flex: 1, textAlign: "right" }}
          >
            Final Status
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {filteredLogs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-center"
              style={{ padding: "60px", flexDirection: "column" }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "3rem", opacity: 0.2, marginBottom: "16px" }}
              >
                search_off
              </span>
              <p className="atelier-subtitle">
                No records found matching the "{filterStatus}" criteria.
              </p>
            </motion.div>
          ) : (
            filteredLogs.map((log, i) => {
              const adherence = getLogAdherence(log);
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex-between"
                  style={{
                    padding: "24px",
                    borderBottom:
                      i < filteredLogs.length - 1
                        ? "1px solid var(--surface-container-low)"
                        : "none",
                    backgroundColor:
                      i % 2 === 0
                        ? "transparent"
                        : "var(--surface-container-lowest)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      flex: 1.5,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: "1rem",
                        color: "var(--on-surface)",
                      }}
                    >
                      {new Date(log.clock_in).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {adherence.length === 0 ? (
                        <span
                          className="atelier-badge"
                          style={{
                            fontSize: "0.65rem",
                            color: "var(--primary)",
                            opacity: 0.6,
                          }}
                        >
                          O.K.
                        </span>
                      ) : (
                        adherence.map((tag) => (
                          <span
                            key={tag}
                            className={`atelier-badge ${tag === "LATE" ? "badge-secondary" : "badge-error"}`}
                            style={{ fontSize: "0.65rem" }}
                          >
                            {tag}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <div
                    className="atelier-subtitle"
                    style={{ flex: 1, fontSize: "0.95rem" }}
                  >
                    {new Date(log.clock_in).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div
                    className="atelier-subtitle"
                    style={{ flex: 1, fontSize: "0.95rem" }}
                  >
                    {log.clock_out ? (
                      new Date(log.clock_out).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    ) : (
                      <span
                        style={{ color: "var(--primary)", fontWeight: 800 }}
                      >
                        ACTIVE NOW
                      </span>
                    )}
                  </div>
                  <div style={{ flex: 1, textAlign: "right" }}>
                    <span
                      className={`atelier-badge ${log.status === "approved" ? "badge-primary" : "badge-secondary"}`}
                    >
                      {log.status}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Attendance;
