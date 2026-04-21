import React, { useState, useEffect } from 'react';
import { adminApi, shiftsApi, logsApi } from '../../services/apiClient';
import { motion, AnimatePresence } from 'framer-motion';
import { AtelierSwal, Toast } from '../../utils/swalCustom';
import StaffModal from '../../components/admin/StaffModal';
import CalendarModal from '../../components/admin/CalendarModal';

const EmployeeDirectory = () => {
  const [employees, setEmployees] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  const initialNewEmployee = { fullName: '', email: '', password: 'password123', userRole: 'employee', initialShifts: [] };
  const [newEmployee, setNewEmployee] = useState(initialNewEmployee);
  const [editData, setEditData] = useState({ fullName: '', email: '', role: 'employee', password: '' });
  const [newAssignment, setNewAssignment] = useState({ shift_id: '', day_of_week: 'Monday' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, assignRes, tempRes] = await Promise.all([
        adminApi.getEmployees(),
        shiftsApi.getAssignments(),
        shiftsApi.getTemplates()
      ]);
      setEmployees(empRes.data || []);
      setAssignments(assignRes.data || []);
      setTemplates(tempRes.data || []);
    } catch (err) { console.error('Fetch Error', err); }
    finally { setLoading(false); }
  };

  const handleCreateEmployee = async (e) => {
    if (e) e.preventDefault();
    try {
      await adminApi.createEmployee(newEmployee);
      setShowEmployeeModal(false); setNewEmployee(initialNewEmployee); fetchData();
      AtelierSwal.fire({ icon: 'success', title: 'Identity Provisioned', text: 'Personnel record and initial schedule have been synchronized.' });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.error || err.message }); }
  };

  const handleUpdateStaff = async (e) => {
    if (e) e.preventDefault();
    try {
      await adminApi.updateEmployee(selectedEmployee.id, { full_name: editData.fullName, email: editData.email, role: editData.role });
      if (editData.password.trim()) await adminApi.resetPassword(selectedEmployee.id, editData.password);
      setShowDetailModal(false); fetchData();
      Toast.fire({ icon: 'success', title: 'Identity Updated' });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Update Failed', text: err.message }); }
  };

  const handleAssignShift = async (assignment) => {
    await shiftsApi.assignShift(assignment);
    const res = await shiftsApi.getAssignments();
    setAssignments(res.data || []);
  };

  const handleRemoveAssignment = async (id) => {
    try { await shiftsApi.deleteAssignment(id); fetchData(); } catch (err) { console.error(err); }
  };

  const handleDownloadReport = async (emp) => {
    try {
      Toast.fire({ icon: 'info', title: 'Preparing report...', timer: 1500 });
      const res = await logsApi.getLogs(emp.id);
      const logs = res.data || [];
      if (logs.length === 0) return AtelierSwal.fire({ icon: 'info', title: 'Empty Record', text: 'No logs found for this employee.' });
      
      const csv = ['Log ID,Date,Clock In,Clock Out,Status', ...logs.map(l => `${l.id},${new Date(l.clock_in).toLocaleDateString()},${new Date(l.clock_in).toLocaleTimeString()},${l.clock_out ? new Date(l.clock_out).toLocaleTimeString() : 'ACTIVE'},${l.status.toUpperCase()}`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Attendance_${emp.full_name.replace(/\s+/g,'_')}.csv`;
      a.click();
      Toast.fire({ icon: 'success', title: 'Report Downloaded' });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Export Failed', text: err.message }); }
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Syncing Employee Management Terminal...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="atelier-page-root">
      <header className="atelier-section-header">
        <div><h2 className="atelier-title-hero">Employee Management</h2><p className="atelier-subtitle">Comprehensive oversight of organization personnel</p></div>
        <button onClick={() => setShowEmployeeModal(true)} className="btn btn-primary"><span className="material-symbols-outlined">person_add</span>Create User</button>
      </header>

      <div className="atelier-panel atelier-table-wrapper">
        <table className="atelier-table">
          <thead>
            <tr>
               <th style={{ width: '30%' }}>Identity</th>
               <th style={{ width: '40%' }}>Weekly Coverage</th>
               <th style={{ textAlign: 'right' }}>Management</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id}>
                <td>
                  <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '12px' }}>
                    <img style={{ width: '44px', height: '44px', borderRadius: '14px' }} src={`https://ui-avatars.com/api/?name=${encodeURIComponent(emp.full_name)}&background=random`} />
                    <div><p style={{ fontWeight: 800 }}>{emp.full_name}</p><p className="atelier-subtitle" style={{ fontSize: '0.75rem' }}>{emp.email}</p></div>
                  </div>
                </td>
                <td>
                  <div className="flex-center" style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                    {assignments.filter(a => a.user_id === emp.id).map(s => (
                      <div key={s.id} className="atelier-badge badge-muted" style={{ fontSize: '0.75rem' }}>
                        {s.day_of_week.substring(0,3)}: {templates.find(t => t.id === s.shift_id)?.name}
                      </div>
                    ))}
                  </div>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="flex-center" style={{ justifyContent: 'flex-end', gap: '8px' }}>
                    <button onClick={() => handleDownloadReport(emp)} className="btn btn-secondary" style={{ backgroundColor: 'var(--primary-container)', color: 'var(--primary)', border: 'none' }} title="Download Report"><span className="material-symbols-outlined">file_download</span></button>
                    <button onClick={() => { setSelectedEmployee(emp); setShowCalendarModal(true); }} className="btn btn-secondary" title="View Timeline"><span className="material-symbols-outlined">calendar_month</span></button>
                    <button onClick={() => { setSelectedEmployee(emp); setEditData({ fullName: emp.full_name, email: emp.email, role: emp.role, password: '' }); setShowDetailModal(true); }} className="btn btn-secondary"><span className="material-symbols-outlined">admin_panel_settings</span>Edit</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showEmployeeModal && (
          <StaffModal mode="create" title="Provision Identity" onClose={() => setShowEmployeeModal(false)} onSubmit={handleCreateEmployee} data={newEmployee} setData={setNewEmployee} templates={templates} assignments={assignments} newAssignment={newAssignment} setNewAssignment={setNewAssignment} handleAssignShift={handleAssignShift} handleRemoveAssignment={handleRemoveAssignment} />
        )}
        {showDetailModal && selectedEmployee && (
          <StaffModal mode="edit" title={selectedEmployee.full_name} onClose={() => setShowDetailModal(false)} onSubmit={handleUpdateStaff} data={editData} setData={setEditData} templates={templates} assignments={assignments} selectedEmployee={selectedEmployee} newAssignment={newAssignment} setNewAssignment={setNewAssignment} handleAssignShift={handleAssignShift} handleRemoveAssignment={handleRemoveAssignment} />
        )}
        {showCalendarModal && selectedEmployee && (
          <CalendarModal employee={selectedEmployee} assignments={assignments} templates={templates} onClose={() => { setShowCalendarModal(false); setSelectedEmployee(null); }} />
        )}
      </AnimatePresence>
      <style>{`
        .form-input { padding: 14px 18px; border-radius: 14px; border: 2px solid var(--outline-variant); font-weight: 700; background-color: var(--surface-container-low); color: var(--on-surface); transition: all 0.2s; font-family: inherit; width: 100%; }
        .input-group label { font-size: 0.75rem; font-weight: 800; color: var(--primary); margin-bottom: 6px; display: block; letter-spacing: 0.05em; }
      `}</style>
    </motion.div>
  );
};

export default EmployeeDirectory;
