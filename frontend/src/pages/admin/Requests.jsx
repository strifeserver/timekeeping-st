import React, { useState, useEffect } from 'react';
import { leavesApi } from '../../services/apiClient';
import { motion } from 'framer-motion';
import { AtelierSwal, Toast } from '../../utils/swalCustom';

const AdminRequests = () => {
  const [allLeaves, setAllLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await leavesApi.getLeaves();
      setAllLeaves(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAction = async (id, status) => {
    try {
      await leavesApi.updateLeave(id, status);
      fetchData();
      Toast.fire({ icon: 'success', title: `Request ${status.toUpperCase()}` });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Action Failed', text: err.message }); }
  };

  const handleDelete = async (id) => {
    const result = await AtelierSwal.fire({ title: 'Delete?', text: 'Remove this record permanently?', icon: 'warning', showCancelButton: true });
    if(result.isConfirmed) { await leavesApi.deleteLeave(id); fetchData(); Toast.fire({ icon: 'success', title: 'Removed' }); }
  };

  if (loading) return <div className="atelier-page-root">Syncing Terminal...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="atelier-page-root">
      <header className="atelier-section-header">
        <div>
          <h2 className="atelier-title-hero">Operational Requests</h2>
          <p>Approval terminal for personnel leave dynamics</p>
        </div>
        <div className="atelier-panel" style={{ padding: '6px', display: 'flex', gap: '4px', borderRadius: '16px' }}>
          {['all', 'pending', 'approved', 'rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', border: 'none' }}>{f}</button>
          ))}
        </div>
      </header>

      <div className="atelier-panel">
        <table className="atelier-table">
          <thead><tr><th>Staff Identity</th><th>Timeline</th><th>Justification</th><th>Status</th><th style={{ textAlign: 'right' }}>Management</th></tr></thead>
          <tbody>
            {allLeaves.filter(l => filter === 'all' || l.status === filter).map(leave => (
              <tr key={leave.id}>
                <td><div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><img style={{ width: '40px', height: '40px', borderRadius: '12px' }} src={`https://ui-avatars.com/api/?name=${encodeURIComponent(leave.profiles?.full_name || 'U')}&background=random`} /><div><p style={{ fontWeight: 800, fontSize: '0.9rem' }}>{leave.profiles?.full_name}</p><p style={{ fontSize: '0.7rem', opacity: 0.7 }}>{leave.profiles?.role}</p></div></div></td>
                <td>
                  {leave.reason.includes('[') ? (
                    <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '8px' }}>
                       <span className="atelier-badge" style={{ fontSize: '0.6rem', padding: '2px 8px' }}>{leave.reason.split(']')[0].substring(1)}</span>
                       <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{new Date(leave.start_date).toLocaleDateString()}</p>
                    </div>
                  ) : (
                    <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{new Date(leave.start_date).toLocaleDateString()} → {new Date(leave.end_date).toLocaleDateString()}</p>
                  )}
                </td>
                <td>
                  <p style={{ fontSize: '0.75rem', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {leave.reason.includes(']') ? leave.reason.split(']').slice(1).join(']').trim() : leave.reason}
                  </p>
                </td>
                <td><span className="atelier-badge">{leave.status}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    {leave.status === 'pending' && (
                      <>
                        <button onClick={() => handleAction(leave.id, 'approved')} className="btn btn-primary" style={{ padding: '6px', minWidth: '32px', borderRadius: '8px' }}><span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>check</span></button>
                        <button onClick={() => handleAction(leave.id, 'rejected')} className="btn btn-danger" style={{ padding: '6px', minWidth: '32px', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--error)' }}><span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>close</span></button>
                      </>
                    )}
                    <button onClick={() => handleDelete(leave.id)} className="btn btn-secondary" style={{ padding: '6px', minWidth: '32px', borderRadius: '8px' }}><span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>delete</span></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default AdminRequests;
