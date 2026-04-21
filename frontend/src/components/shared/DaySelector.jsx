import React from 'react';

const DaySelector = ({ selectedDays = [], onToggle, label = "Operational Blueprint Days" }) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  return (
    <div className="atelier-input-group">
      <label className="atelier-label">{label}</label>
      <div className="flex-center" style={{ flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-start' }}>
        {days.map(day => {
          const isSelected = selectedDays.includes(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => onToggle(day)}
              className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 16px', fontSize: '0.75rem', minWidth: 'auto', border: isSelected ? 'none' : '1px solid var(--outline-variant)' }}
            >
              {day.substring(0, 3)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DaySelector;
