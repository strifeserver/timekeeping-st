import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AtelierSwal } from '../../utils/swalCustom';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const AttendanceCalendar = ({ logs = [], leaves = [], assignments = [], templates = [], title = "Timeline Overview" }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // Align Mon-Sun

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getDayDetails = (dayNum) => {
    const d = new Date(year, month, dayNum);
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1];

    const log = logs.find(l => l.clock_in.startsWith(dateStr));
    const assignment = assignments.find(a => a.day_of_week === dayOfWeek);
    const template = assignment ? templates.find(t => t.id === assignment.shift_id) : null;
    const leave = leaves.find(l => l.status === 'approved' && dateStr >= l.start_date && dateStr <= l.end_date);

    const details = {
      day: dayNum,
      dateStr,
      log,
      assignment,
      template,
      leave,
      color: 'transparent',
      label: '',
      isLate: false,
      isEarlyOut: false
    };

    if (log && log.clock_out) {
      details.color = '#4CAF50';
      details.label = 'WORKED';
      
      if (template) {
        const clockIn = new Date(log.clock_in);
        const [startH, startM] = template.start_time.split(':').map(Number);
        const scheduledStart = new Date(clockIn);
        scheduledStart.setHours(startH, startM, 0, 0);
        if (clockIn > scheduledStart) details.isLate = true;

        const clockOut = new Date(log.clock_out);
        const [endH, endM] = template.end_time.split(':').map(Number);
        const scheduledEnd = new Date(clockOut);
        scheduledEnd.setHours(endH, endM, 0, 0);
        if (clockOut < scheduledEnd) details.isEarlyOut = true;
      }
    } else if (leave) {
      details.color = '#FF9800';
      details.label = 'LEAVE';
    } else if (assignment) {
      details.color = '#9E9E9E';
      details.label = 'SHIFT';
    }

    return details;
  };

  const handleDayClick = (details) => {
    if (!details.log && !details.template && !details.leave) return;

    let html = `
      <div style="text-align: left; font-size: 0.9rem;">
        ${details.template ? `
          <div style="margin-bottom: 16px; padding: 12px; background: var(--surface-container-high); border-radius: 12px;">
            <p style="font-weight: 800; color: var(--primary); margin-bottom: 4px;">SCHEDULED BLUEPRINT</p>
            <p style="font-weight: 700;">${details.template.name}</p>
            <p style="opacity: 0.7;">${details.template.start_time.substring(0,5)} - ${details.template.end_time.substring(0,5)}</p>
          </div>
        ` : '<p style="margin-bottom: 16px; opacity: 0.5;">No scheduled shift for this day.</p>'}

        ${details.log ? `
          <div style="margin-bottom: 16px; padding: 12px; background: var(--secondary-container); border-radius: 12px; color: var(--on-secondary-container);">
            <p style="font-weight: 800; margin-bottom: 4px;">ACTUAL LOG</p>
            <p><b>Clock In:</b> ${new Date(details.log.clock_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            <p><b>Clock Out:</b> ${details.log.clock_out ? new Date(details.log.clock_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}</p>
          </div>
        ` : ''}

        ${details.leave ? `
          <div style="padding: 12px; background: var(--tertiary-container); border-radius: 12px; color: var(--on-tertiary-container);">
            <p style="font-weight: 800; margin-bottom: 4px;">APPROVED LEAVE</p>
            <p>${details.leave.leave_type || 'General'} Leave</p>
            <p style="font-size: 0.8rem; opacity: 0.8;">${details.leave.reason}</p>
          </div>
        ` : ''}

        <div style="display: flex; gap: 8px; margin-top: 16px;">
          ${details.isLate ? '<span style="padding: 4px 10px; background: var(--error); color: white; border-radius: 6px; font-size: 0.7rem; font-weight: 900;">LATE ENTRY</span>' : ''}
          ${details.isEarlyOut ? '<span style="padding: 4px 10px; background: var(--secondary); color: white; border-radius: 6px; font-size: 0.7rem; font-weight: 900;">EARLY OUT</span>' : ''}
        </div>
      </div>
    `;

    AtelierSwal.fire({
      title: `Snapshot: ${new Date(details.dateStr).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}`,
      html: html,
      showConfirmButton: false,
      showCloseButton: true
    });
  };

  return (
    <div className="atelier-panel" style={{ padding: '32px' }}>
      <header className="flex-between" style={{ marginBottom: '32px' }}>
        <div>
          <h3 style={{ fontWeight: 800 }}>{title}</h3>
          <p className="atelier-subtitle" style={{ fontSize: '0.85rem' }}>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex-center" style={{ gap: '8px' }}>
          <button onClick={prevMonth} className="btn btn-secondary" style={{ padding: '8px', minWidth: '40px' }}><span className="material-symbols-outlined">chevron_left</span></button>
          <button onClick={nextMonth} className="btn btn-secondary" style={{ padding: '8px', minWidth: '40px' }}><span className="material-symbols-outlined">chevron_right</span></button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', marginBottom: '12px' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => <span key={d} className="atelier-label" style={{ opacity: 0.5, fontSize: '0.6rem' }}>{d}</span>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
        {Array(offset).fill(null).map((_, i) => <div key={`off-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const details = getDayDetails(day);
          const stateColor = details.label === 'WORKED' ? 'var(--primary)' : 
                             details.label === 'LEAVE' ? 'var(--secondary)' : 
                             details.label === 'SHIFT' ? 'var(--outline-variant)' : 'transparent';
          
          return (
            <div 
              key={day} 
              onClick={() => handleDayClick(details)}
              style={{ 
                aspectRatio: '1', 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center', 
                borderRadius: '12px', 
                border: details.color === 'transparent' ? '1px solid var(--outline-variant)' : 'none',
                backgroundColor: details.color === 'transparent' ? 'transparent' : stateColor,
                color: details.color !== 'transparent' ? 'white' : 'inherit',
                position: 'relative',
                transition: 'var(--transition-cubic)',
                cursor: (details.log || details.template || details.leave) ? 'pointer' : 'default'
              }}
              className="calendar-day-tile"
            >
              <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{day}</span>
              {details.label && <span style={{ fontSize: '0.5rem', fontWeight: 900, textTransform: 'uppercase', marginTop: '2px', opacity: 0.8 }}>{details.label}</span>}
              
              <div style={{ position: 'absolute', top: '4px', right: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {details.isLate && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--error)', border: '1px solid white' }} title="Late Entry" />}
                {details.isEarlyOut && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--secondary)', border: '1px solid white' }} title="Early Out" />}
              </div>
            </div>
          );
        })}
      </div>

      <footer className="flex-center" style={{ marginTop: '32px', gap: '20px', backgroundColor: 'var(--surface-container-low)', padding: '16px', borderRadius: '16px', border: '1px solid var(--outline-variant)' }}>
        <div className="flex-center" style={{ gap: '8px' }}><div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--outline-variant)' }} /> <span className="atelier-label" style={{ fontSize: '0.65rem' }}>SHIFT</span></div>
        <div className="flex-center" style={{ gap: '8px' }}><div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--secondary)' }} /> <span className="atelier-label" style={{ fontSize: '0.65rem' }}>LEAVE</span></div>
        <div className="flex-center" style={{ gap: '8px' }}><div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--primary)' }} /> <span className="atelier-label" style={{ fontSize: '0.65rem' }}>DONE</span></div>
      </footer>
    </div>
  );
};

export default AttendanceCalendar;
