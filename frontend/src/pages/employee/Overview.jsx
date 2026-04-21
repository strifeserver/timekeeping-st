import React, { useState, useEffect } from "react";
import { logsApi, shiftsApi } from "../../services/apiClient";
import { motion } from "framer-motion";
import { AtelierSwal, Toast } from "../../utils/swalCustom";
import StatCard from "../../components/shared/StatCard";

const Overview = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [todayShift, setTodayShift] = useState(null);
  const [activeLog, setActiveLog] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const [logsRes, shiftsRes] = await Promise.all([
        logsApi.getLogs(),
        shiftsApi.getAssignments(),
      ]);

      const allLogs = logsRes.data || [];
      const allShifts = shiftsRes.data || [];

      setLogs(allLogs);
      setAssignments(allShifts);
      setActiveLog(allLogs.find((log) => !log.clock_out));

      const DAYS = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const todayName = DAYS[new Date().getDay()];
      const currentShift = allShifts.find((s) => s.day_of_week === todayName);
      setTodayShift(currentShift?.shift_templates || null);
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClockAction = async () => {
    try {
      if (activeLog) {
        if (todayShift) {
          const [endH, endM] = todayShift.end_time.split(":").map(Number);
          const scheduledEnd = new Date();
          scheduledEnd.setHours(endH, endM, 0, 0);

          if (currentTime < scheduledEnd) {
            const result = await AtelierSwal.fire({
              title: "Early Departure?",
              text: `Your shift is scheduled until ${todayShift.end_time.substring(0, 5)}. Clocking out now will be recorded as an early departure.`,
              icon: "warning",
              showCancelButton: true,
              confirmButtonText: "Yes, Time Out",
              cancelButtonText: "Stay on Duty",
            });
            if (!result.isConfirmed) return;
          }
        }
        await logsApi.clockOut();
        Toast.fire({ icon: "success", title: "Successfully Timed Out" });
      } else {
        await logsApi.clockIn();
        Toast.fire({ icon: "success", title: "Welcome! You are now Timed In" });
      }
      fetchData();
    } catch (err) {
      AtelierSwal.fire({
        title: "Operation Failed",
        text: err.response?.data?.error || err.message,
        icon: "error",
      });
    }
  };

  const checkIsLate = () => {
    if (!activeLog || !todayShift) return false;
    const clockInTime = new Date(activeLog.clock_in);
    const [shiftH, shiftM] = todayShift.start_time.split(":").map(Number);
    const scheduledStart = new Date(clockInTime);
    scheduledStart.setHours(shiftH, shiftM, 0, 0);
    return clockInTime > scheduledStart;
  };

  const isLate = checkIsLate();

  const isEarlyOutPotential =
    activeLog &&
    todayShift &&
    currentTime <
      (() => {
        const [h, m] = todayShift.end_time.split(":").map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        return d;
      })();

  const alreadyLoggedToday =
    !activeLog &&
    logs.some((log) => {
      const d = new Date(log.clock_in);
      const today = new Date();
      return (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    });

  const getWeeklyStats = () => {
    const now = new Date();
    const currentDay = now.getDay();
    const diff = now.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    const weeklyLogs = logs.filter((l) => new Date(l.clock_in) >= monday);
    let totalMs = 0;
    weeklyLogs.forEach((l) => {
      const start = new Date(l.clock_in);
      const end = l.clock_out ? new Date(l.clock_out) : new Date();
      totalMs += end - start;
    });

    const hours = (totalMs / 3600000).toFixed(1);
    const pendingCount = logs.filter((l) => l.status === "pending").length;
    return { hours, pendingCount, progress: Math.min((hours / 40) * 100, 100) };
  };

  const stats = getWeeklyStats();

  if (loading)
    return (
      <div style={{ padding: "100px", textAlign: "center" }}>
        Syncing Terminal...
      </div>
    );

  return (
    <div className="atelier-page-root">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="atelier-card-grid"
        style={{ gridColumn: "1 / -1" }}
      >
        <StatCard
          title="Weekly Progress"
          value={stats.hours}
          subtext="hrs"
          icon="schedule"
          progress={stats.progress}
        />
        <StatCard
          title="Management Inbox"
          value={stats.pendingCount}
          subtext="Requests"
          icon="pending_actions"
          color="var(--secondary)"
        />
      </motion.div>

      <motion.section
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="atelier-panel"
        style={{
          padding: "48px",
          display: "flex",
          alignItems: "center",
          gap: "48px",
          gridColumn: "1 / -1",
        }}
      >
        <div style={{ flex: 1 }}>
          <div className="space-y-4">
            <div
              className="flex-center"
              style={{
                justifyContent: "flex-start",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <div className="atelier-badge badge-muted">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "18px" }}
                >
                  event_available
                </span>
                {todayShift
                  ? `Today: ${todayShift.name} (${todayShift.start_time.substring(0, 5)} - ${todayShift.end_time.substring(0, 5)})`
                  : "No Scheduled Shift Today"}
              </div>

              {isLate && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="atelier-badge badge-error"
                  style={{ border: "2px solid var(--secondary)" }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "18px" }}
                  >
                    warning
                  </span>
                  LATE ENTRY
                </motion.div>
              )}
            </div>

            <div
              className={`atelier-badge ${activeLog ? "badge-primary" : alreadyLoggedToday ? "badge-muted" : "badge-secondary"}`}
              style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
            >
              Status:{" "}
              {activeLog
                ? "Timed In"
                : alreadyLoggedToday
                  ? "Shift Completed"
                  : "Not Timed In"}
            </div>

            <h3
              className="atelier-title-hero"
              style={{
                fontSize: "6rem",
                letterSpacing: "-6px",
                lineHeight: 0.9,
              }}
            >
              {currentTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
              <span
                className="atelier-subtitle"
                style={{
                  fontSize: "1.5rem",
                  letterSpacing: "2px",
                  marginLeft: "8px",
                }}
              >
                {
                  currentTime
                    .toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })
                    .split(" ")[1]
                }
              </span>
            </h3>

            <p
              className="atelier-subtitle"
              style={{ fontSize: "1.1rem", maxWidth: "420px", lineHeight: 1.6 }}
            >
              {activeLog
                ? `Wonderful! You've been active since ${new Date(activeLog.clock_in).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Keep up the organic spirit.`
                : alreadyLoggedToday
                  ? "Today's operational session is complete. You have already recorded your attendance for the Organic Atelier. Great work!"
                  : "Ready to start your day at the Organic Atelier? Tap below to record your arrival and start your session."}
            </p>

            <div
              className="flex-center"
              style={{
                justifyContent: "flex-start",
                gap: "20px",
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={handleClockAction}
                disabled={!!activeLog || alreadyLoggedToday}
                className="btn btn-primary bg-organic-gradient"
                style={{
                  padding: "20px 48px",
                  fontSize: "1.25rem",
                  borderRadius: "var(--radius-full)",
                  opacity: activeLog || alreadyLoggedToday ? 0.2 : 1,
                  boxShadow: "0 12px 32px rgba(76, 175, 80, 0.25)",
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "28px" }}
                >
                  play_arrow
                </span>{" "}
                {alreadyLoggedToday ? "Already Logged" : "Time In"}
              </button>
              <button
                onClick={handleClockAction}
                disabled={!activeLog}
                className="btn"
                style={{
                  padding: "20px 48px",
                  fontSize: "1.25rem",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: activeLog
                    ? "var(--error)"
                    : "var(--surface-container-high)",
                  color: activeLog ? "white" : "var(--on-surface-variant)",
                  opacity: activeLog ? 1 : 0.4,
                  boxShadow: activeLog
                    ? "0 12px 32px rgba(167, 59, 33, 0.2)"
                    : "none",
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "28px" }}
                >
                  stop
                </span>{" "}
                {isEarlyOutPotential ? "Time out Early" : "Time Out"}
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            width: "280px",
            height: "280px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "-20px",
              backgroundColor: activeLog
                ? "var(--primary-container)"
                : "var(--secondary-container)",
              borderRadius: "50%",
              opacity: 0.15,
              animation: activeLog ? "pulse 3s infinite ease-in-out" : "none",
            }}
          ></div>
          <div
            style={{
              position: "absolute",
              inset: "0px",
              backgroundColor: activeLog
                ? "var(--primary-container)"
                : "var(--secondary-container)",
              borderRadius: "50%",
              opacity: 0.1,
              animation: activeLog
                ? "pulse 3s infinite ease-in-out 1.5s"
                : "none",
            }}
          ></div>
          <img
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              position: "relative",
              zIndex: 10,
              filter: activeLog ? "none" : "grayscale(1) opacity(0.7)",
            }}
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRpxKQJraUFG2ZIsQo6qPnsylcq-eVYGdl59iU9HiyflUsg25zTA4oFITkoN3WT1i7vtagTsiozKcpN-Wvvr-X7tIgWRGA2vXFc-D6j3Cf1J1CkGV2zJPi8Gx7irpLlIRGUNFOEB3RuR-hpMpwIvxSYUag2-ATtqSXF0xXjAOBYUHpZBmBWg6MTxXgboXUqksDZuHOJTIA4rekm1ibL4lvBj724jU7dvtJBFCccBn9Bteu84f-Orsp6a5ELLyiZxpgkF9wHDgdWvkX"
            alt="Atelier Decorative"
          />
        </div>
      </motion.section>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.15; }
          50% { transform: scale(1.15); opacity: 0.05; }
          100% { transform: scale(1); opacity: 0.15; }
        }
        @media (max-width: 900px) {
          section { flex-direction: column !important; text-align: center !important; }
          .material-symbols-outlined { font-size: 24px; }
          h3 { font-size: 4rem !important; }
        }
      `}</style>
    </div>
  );
};

export default Overview;
