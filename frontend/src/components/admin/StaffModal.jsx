import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AtelierSwal, Toast } from "../../utils/swalCustom";
import DaySelector from "../shared/DaySelector";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const StaffModal = ({
  mode = "edit",
  onClose,
  onSubmit,
  data,
  setData,
  title,
  templates,
  assignments,
  selectedEmployee,
  newAssignment,
  setNewAssignment,
  handleAssignShift,
  handleRemoveAssignment,
}) => {
  const [selectedDays, setSelectedDays] = useState([]);

  useEffect(() => {
    if (newAssignment.shift_id) {
      const template = templates.find((t) => t.id === newAssignment.shift_id);
      if (template && template.days && template.days.length > 0) {
        setSelectedDays(template.days);
      }
    }
  }, [newAssignment.shift_id, templates]);

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleBatchAddPending = (e) => {
    e.preventDefault();
    if (!newAssignment.shift_id || selectedDays.length === 0) return;

    let updatedShifts = [...(data.initialShifts || [])];
    selectedDays.forEach((day) => {
      updatedShifts = updatedShifts.filter((s) => s.day_of_week !== day);
      updatedShifts.push({
        shift_id: newAssignment.shift_id,
        day_of_week: day,
      });
    });

    setData({ ...data, initialShifts: updatedShifts });
    setSelectedDays([]);
    setNewAssignment({ ...newAssignment, shift_id: "" });
  };

  const handleBatchAssignDatabase = async (e) => {
    e.preventDefault();
    if (!newAssignment.shift_id || selectedDays.length === 0) return;

    try {
      for (const day of selectedDays) {
        await handleAssignShift({
          shift_id: newAssignment.shift_id,
          day_of_week: day,
          user_id: selectedEmployee.id,
        });
      }
      setSelectedDays([]);
      setNewAssignment({ ...newAssignment, shift_id: "" });
      Toast.fire({
        icon: "success",
        title: `Assigned ${selectedDays.length} days successfully`,
      });
    } catch (err) {
      AtelierSwal.fire({
        icon: "error",
        title: "Assignment Failed",
        text: err.message,
      });
    }
  };

  const handleRemovePendingShift = (day) => {
    setData({
      ...data,
      initialShifts: data.initialShifts.filter((s) => s.day_of_week !== day),
    });
  };

  return (
    <div className="atelier-modal-viewport">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="atelier-overlay"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="atelier-panel atelier-modal-content dual-pane"
      >
        <div className="space-y-6">
          <div className="atelier-modal-header">
            <img
              className="atelier-avatar-lg"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(data.fullName || "User")}&background=random&size=128`}
            />
            <h3 className="atelier-title-hero" style={{ fontSize: "1.8rem" }}>
              {title}
            </h3>
            <p className="atelier-subtitle" style={{ fontSize: "0.85rem" }}>
              {mode === "edit" ? "Edit Employee Details" : "Add New Employee"}
            </p>
          </div>
          <form id="staffModalForm" onSubmit={onSubmit} className="space-y-5">
            <div className="atelier-input-group">
              <label className="atelier-label">FULL NAME</label>
              <input
                type="text"
                required
                value={data.fullName}
                onChange={(e) => setData({ ...data, fullName: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div className="atelier-input-group">
              <label className="atelier-label">EMAIL ADDRESS</label>
              <input
                type="email"
                required
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div className="atelier-input-group">
              <label className="atelier-label">ACCOUNT ROLE</label>
              <select
                value={data.role || data.userRole}
                onChange={(e) =>
                  setData({
                    ...data,
                    role: e.target.value,
                    userRole: e.target.value,
                  })
                }
                className="atelier-input"
              >
                <option value="employee">Employee</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div
              className="atelier-input-group"
              style={{
                paddingTop: "20px",
                borderTop: "1px solid var(--outline-variant)",
              }}
            >
              <label
                className="atelier-label"
                style={{
                  color:
                    mode === "edit" && data.password
                      ? "var(--error)"
                      : "var(--primary)",
                }}
              >
                {mode === "edit" ? "CHANGE PASSWORD" : "SET PASSWORD"}
              </label>
              <input
                type="text"
                placeholder={
                  mode === "edit"
                    ? "Leave blank to keep current"
                    : "Default: password123"
                }
                required={mode === "create"}
                value={data.password}
                onChange={(e) => setData({ ...data, password: e.target.value })}
                className="atelier-input"
                style={{
                  borderColor:
                    mode === "edit" && data.password
                      ? "var(--error)"
                      : "var(--outline-variant)",
                }}
              />
            </div>
            <div
              className="flex-between"
              style={{ gap: "12px", marginTop: "32px" }}
            >
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 2, padding: "16px" }}
              >
                <span className="material-symbols-outlined">
                  {mode === "edit" ? "save" : "person_add"}
                </span>
                {mode === "edit" ? "Save Changes" : "Add Employee"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
                style={{ flex: 1, padding: "16px" }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        <div className="atelier-modal-divider">
          <h4
            style={{
              fontWeight: 800,
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span className="material-symbols-outlined">calendar_month</span>
            Weekly Shift Schedule
          </h4>
          <div
            style={{
              display: "grid",
              gap: "12px",
              marginBottom: "32px",
              minHeight: "100px",
            }}
          >
            {mode === "edit"
              ? assignments
                  .filter((a) => a.user_id === selectedEmployee?.id)
                  .sort(
                    (a, b) =>
                      DAYS.indexOf(a.day_of_week) - DAYS.indexOf(b.day_of_week),
                  )
                  .map((s) => {
                    const t = templates.find((temp) => temp.id === s.shift_id);
                    return (
                      <div key={s.id} className="atelier-assignment-item">
                        <div>
                          <p style={{ fontWeight: 900, fontSize: "0.85rem" }}>
                            {s.day_of_week}
                          </p>
                          <p style={{ fontSize: "0.75rem", opacity: 0.7 }}>
                            {t?.name || "Assigned Shift"}
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveAssignment(s.id)}
                          className="btn btn-danger"
                          style={{
                            padding: "8px",
                            minWidth: "40px",
                            borderRadius: "12px",
                          }}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: "1.2rem" }}
                          >
                            delete
                          </span>
                        </button>
                      </div>
                    );
                  })
              : (data.initialShifts || [])
                  .sort(
                    (a, b) =>
                      DAYS.indexOf(a.day_of_week) - DAYS.indexOf(b.day_of_week),
                  )
                  .map((s) => {
                    const t = templates.find((temp) => temp.id === s.shift_id);
                    return (
                      <div
                        key={s.day_of_week}
                        className="atelier-assignment-item pending"
                      >
                        <div>
                          <p style={{ fontWeight: 900, fontSize: "0.85rem" }}>
                            {s.day_of_week}
                          </p>
                          <p style={{ fontSize: "0.75rem", opacity: 0.8 }}>
                            {t?.name || "Assigned Shift"}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            handleRemovePendingShift(s.day_of_week)
                          }
                          className="btn btn-danger"
                          style={{
                            padding: "8px",
                            minWidth: "40px",
                            borderRadius: "12px",
                            background: "white",
                            color: "var(--error)",
                          }}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: "1.2rem" }}
                          >
                            close
                          </span>
                        </button>
                      </div>
                    );
                  })}
            {(mode === "edit"
              ? assignments.filter((a) => a.user_id === selectedEmployee?.id)
              : data.initialShifts || []
            ).length === 0 && (
              <div
                style={{
                  padding: "40px",
                  textAlign: "center",
                  backgroundColor: "var(--surface-container-low)",
                  borderRadius: "16px",
                  border: "2px dashed var(--outline-variant)",
                  opacity: 0.5,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "2rem", marginBottom: "8px" }}
                >
                  event_busy
                </span>
                <p style={{ fontSize: "0.85rem", fontWeight: 700 }}>
                  No Shifts Assigned
                </p>
              </div>
            )}
          </div>
          <div className="atelier-batch-assignment-box">
            <h5
              style={{
                fontWeight: 900,
                marginBottom: "20px",
                fontSize: "0.96rem",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--primary)",
              }}
            >
              <span className="material-symbols-outlined">add_to_photos</span>
              Assign Multiple Shifts
            </h5>
            <form
              onSubmit={
                mode === "edit"
                  ? handleBatchAssignDatabase
                  : handleBatchAddPending
              }
              className="space-y-6"
            >
              <DaySelector
                selectedDays={selectedDays}
                onToggle={toggleDay}
                label="1. SELECT DAYS"
              />
              <div className="atelier-input-group">
                <label className="atelier-label">
                  2. SELECT SHIFT TEMPLATE
                </label>
                <select
                  required
                  value={newAssignment.shift_id}
                  onChange={(e) =>
                    setNewAssignment({
                      ...newAssignment,
                      shift_id: e.target.value,
                    })
                  }
                  className="atelier-input"
                >
                  <option value="">-- Choose Shift --</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.start_time.substring(0, 5)} -{" "}
                      {t.end_time.substring(0, 5)})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={selectedDays.length === 0 || !newAssignment.shift_id}
                className="btn btn-primary"
                style={{
                  width: "100%",
                  opacity:
                    selectedDays.length === 0 || !newAssignment.shift_id
                      ? 0.5
                      : 1,
                }}
              >
                Assign Shifts ({selectedDays.length} Days)
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StaffModal;
