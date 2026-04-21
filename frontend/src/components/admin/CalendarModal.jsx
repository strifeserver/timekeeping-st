import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { logsApi, leavesApi } from "../../services/apiClient";
import AttendanceCalendar from "../shared/AttendanceCalendar";

const CalendarModal = ({ employee, onClose, assignments, templates }) => {
  const [logs, setLogs] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const [logsRes, leavesRes] = await Promise.all([
          logsApi.getLogs(employee.id),
          leavesApi.getLeaves(employee.id),
        ]);
        setLogs(logsRes.data || []);
        setLeaves(leavesRes.data || []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchHistory();
  }, [employee.id]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.8)",
          backdropFilter: "blur(12px)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ position: "relative", width: "100%", maxWidth: "700px" }}
      >
        {loading ? (
          <div
            className="glass-panel"
            style={{ padding: "60px", textAlign: "center" }}
          >
            Synchronizing History...
          </div>
        ) : (
          <AttendanceCalendar
            logs={logs}
            leaves={leaves}
            assignments={assignments.filter((a) => a.user_id === employee.id)}
            templates={templates}
            title={`${employee.full_name}'s Timeline`}
          />
        )}
        <button
          onClick={onClose}
          className="btn btn-primary"
          style={{ width: "100%", marginTop: "16px" }}
        >
          Close History
        </button>
      </motion.div>
    </div>
  );
};

export default CalendarModal;
