import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, subtext, icon, color = 'var(--primary)', progress }) => {
  return (
    <div className="atelier-panel" style={{ padding: '32px', flex: 1 }}>
      <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '8px', marginBottom: '12px', color: color }}>
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        <span className="atelier-label" style={{ color: 'inherit' }}>{title}</span>
      </div>
      <h4 className="atelier-title-hero" style={{ fontSize: '2.5rem' }}>
        {value}
        {subtext && <span className="atelier-subtitle" style={{ marginLeft: '4px' }}>{subtext}</span>}
      </h4>
      
      {progress !== undefined && (
        <div style={{ height: '6px', backgroundColor: 'var(--surface-container-high)', borderRadius: '3px', marginTop: '16px', overflow: 'hidden' }}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            style={{ height: '100%', backgroundColor: color, borderRadius: '3px' }} 
          />
        </div>
      )}
      
      {!progress && !subtext && (
        <p className="atelier-subtitle" style={{ marginTop: '8px' }}>Operational Status: Active</p>
      )}
    </div>
  );
};

export default StatCard;
