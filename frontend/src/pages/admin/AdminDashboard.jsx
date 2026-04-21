import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/apiClient';
import { motion } from 'framer-motion';
import { useConfig } from '../../context/ConfigContext';

const AdminDashboard = () => {
  const { adminTitle } = useConfig();
  const [summary, setSummary] = useState({ 
    stats: { totalEmployees: 0, presentToday: 0, lateArrivals: 0, pendingLeaves: 0 }, 
    today: [], 
    recent: [] 
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSummary();
      setSummary(res.data);
    } catch (err) {
      console.error('Failed to fetch summary', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Synchronizing Operational Summary...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="atelier-page-root">
      <header className="atelier-section-header">
        <div className="space-y-2">
          <h2 className="atelier-title-hero">{adminTitle}</h2>
          <p className="atelier-subtitle">Dashboard / Overview</p>
        </div>
      </header>

      {/* Metrics Terminal */}
      <div className="atelier-card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        <div className="atelier-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="atelier-label" style={{ opacity: 0.6 }}>Total Employees</p>
            <h3 className="atelier-title-hero" style={{ fontSize: '2.5rem', marginTop: '4px' }}>{summary.stats?.totalEmployees || 0}</h3>
          </div>
          <div className="flex-center" style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--primary-container)', color: 'var(--primary)' }}>
            <span className="material-symbols-outlined">groups</span>
          </div>
        </div>

        <div className="atelier-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="atelier-label" style={{ opacity: 0.6 }}>Present Today</p>
            <h3 className="atelier-title-hero" style={{ fontSize: '2.5rem', marginTop: '4px' }}>{summary.stats?.presentToday || 0}</h3>
          </div>
          <div className="flex-center" style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--secondary-container)', color: 'var(--secondary)' }}>
            <span className="material-symbols-outlined">how_to_reg</span>
          </div>
        </div>

        <div className="atelier-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="atelier-label" style={{ opacity: 0.6 }}>Late Arrivals</p>
            <h3 className="atelier-title-hero" style={{ fontSize: '2.5rem', marginTop: '4px', color: summary.stats?.lateArrivals > 0 ? 'var(--error)' : 'inherit' }}>{summary.stats?.lateArrivals || 0}</h3>
          </div>
          <div className="flex-center" style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--error-container)', color: 'var(--error)' }}>
            <span className="material-symbols-outlined">alarm_on</span>
          </div>
        </div>

        <div className="atelier-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="atelier-label" style={{ opacity: 0.6 }}>Leave Requests</p>
            <h3 className="atelier-title-hero" style={{ fontSize: '2.5rem', marginTop: '4px' }}>{summary.stats?.pendingLeaves || 0}</h3>
          </div>
          <div className="flex-center" style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--tertiary-container)', color: 'var(--tertiary)' }}>
            <span className="material-symbols-outlined">event_busy</span>
          </div>
        </div>
      </div>

      <div className="atelier-card-grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Main Feed: Recent Logs */}
        <div className="atelier-panel" style={{ padding: '32px' }}>
          <header className="flex-between" style={{ marginBottom: '24px' }}>
            <h4 className="atelier-label" style={{ fontSize: '0.9rem' }}>Recent Attendance Logs</h4>
            <span className="atelier-badge badge-muted">CHRONOLOGICAL FEED</span>
          </header>
          
          <div className="space-y-2">
            {summary.recent && summary.recent.length > 0 ? (
              summary.recent.map(log => (
                <div key={log.id} className="flex-between" style={{ padding: '16px', backgroundColor: 'var(--surface-container-low)', borderRadius: '16px', border: '1px solid var(--outline-variant)' }}>
                  <div className="flex-center" style={{ gap: '16px' }}>
                    <img className="atelier-avatar" style={{ width: '40px', height: '40px', borderRadius: '12px' }} src={`https://ui-avatars.com/api/?name=${encodeURIComponent(log.profiles?.full_name || 'U')}&background=random`} alt="User" />
                    <div>
                      <p style={{ fontWeight: 800, fontSize: '0.9rem' }}>{log.profiles?.full_name}</p>
                      <p className="atelier-subtitle" style={{ fontSize: '0.75rem' }}>{new Date(log.clock_in).toLocaleDateString([], { month: 'short', day: 'numeric' })} at {new Date(log.clock_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className="atelier-badge badge-primary" style={{ fontSize: '0.65rem' }}>CLOCK IN</div>
                </div>
              ))
            ) : (
              <p className="atelier-subtitle" style={{ textAlign: 'center', padding: '40px' }}>No recent activity recorded</p>
            )}
          </div>
        </div>

        {/* Localized View: Today's Active Roster */}
        <div className="atelier-panel" style={{ padding: '32px' }}>
          <h4 className="atelier-label" style={{ marginBottom: '24px', fontSize: '0.9rem' }}>Present Today</h4>
          <div className="space-y-4">
            {summary.today && summary.today.length > 0 ? (
              summary.today.map(log => (
                <div key={log.id} className="flex-center" style={{ justifyContent: 'flex-start', gap: '12px' }}>
                  <img className="atelier-avatar" style={{ width: '32px', height: '32px', borderRadius: '10px' }} src={`https://ui-avatars.com/api/?name=${encodeURIComponent(log.profiles?.full_name || 'U')}&background=random`} />
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{log.profiles?.full_name}</p>
                    <p style={{ fontSize: '0.7rem', opacity: 0.6 }}>Active</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="atelier-subtitle" style={{ fontSize: '0.8rem' }}>No personnel active today</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
