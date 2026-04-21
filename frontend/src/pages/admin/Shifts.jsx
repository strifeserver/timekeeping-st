import React, { useState, useEffect } from 'react';
import { shiftsApi } from '../../services/apiClient';
import { motion, AnimatePresence } from 'framer-motion';
import { AtelierSwal, Toast } from '../../utils/swalCustom';
import DaySelector from '../../components/shared/DaySelector';

const Shifts = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showEditTemplateModal, setShowEditTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  
  const initialNewTemplate = { name: '', start_time: '09:00', end_time: '18:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };
  const [newTemplate, setNewTemplate] = useState(initialNewTemplate);
  const [editTemplateData, setEditTemplateData] = useState(initialNewTemplate);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await shiftsApi.getTemplates();
      setTemplates(res.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      await shiftsApi.createTemplate(newTemplate);
      setShowTemplateModal(false); setNewTemplate(initialNewTemplate); fetchData();
      Toast.fire({ icon: 'success', title: 'Blueprint Created' });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Error', text: err.message }); }
  };

  const handleUpdateTemplate = async (e) => {
    e.preventDefault();
    try {
      await shiftsApi.updateTemplate(selectedTemplate.id, editTemplateData);
      setShowEditTemplateModal(false); fetchData();
      Toast.fire({ icon: 'success', title: 'Blueprint Updated' });
    } catch (err) { AtelierSwal.fire({ icon: 'error', title: 'Error', text: err.message }); }
  };

  const toggleTemplateDay = (day, isEdit = false) => {
    const data = isEdit ? editTemplateData : newTemplate;
    const setter = isEdit ? setEditTemplateData : setNewTemplate;
    const currentDays = data.days || [];
    setter({ ...data, days: currentDays.includes(day) ? currentDays.filter(d => d !== day) : [...currentDays, day] });
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center' }}>Syncing Shift Blueprints...</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="atelier-page-root">
      <header className="atelier-section-header">
        <div>
          <h2 className="atelier-title-hero">Shift Blueprints</h2>
          <p className="atelier-subtitle">Base coverage definitions for the Organic Atelier</p>
        </div>
        <button onClick={() => setShowTemplateModal(true)} className="btn btn-primary">
          <span className="material-symbols-outlined">add</span>
          New Master Shift
        </button>
      </header>

      <div className="atelier-card-grid">
        {templates.map(t => (
          <div key={t.id} className="atelier-panel" style={{ padding: '24px' }}>
            <div className="flex-between">
              <h4 style={{ fontWeight: 900 }}>{t.name}</h4>
              <div className="flex-center" style={{ gap: '8px' }}>
                <button onClick={() => { setSelectedTemplate(t); setEditTemplateData({ name: t.name, start_time: t.start_time, end_time: t.end_time, days: t.days || [] }); setShowEditTemplateModal(true); }} className="btn btn-secondary" style={{ padding: '8px', minWidth: '40px' }}><span className="material-symbols-outlined">edit</span></button>
                <button onClick={async () => {
                  const result = await AtelierSwal.fire({ title: 'Delete?', text: 'Remove this blueprint?', icon: 'warning', showCancelButton: true });
                  if(result.isConfirmed) { await shiftsApi.deleteTemplate(t.id); fetchData(); Toast.fire({ icon: 'success', title: 'Removed' }); }
                }} className="btn btn-danger" style={{ padding: '8px', minWidth: '40px' }}><span className="material-symbols-outlined">delete</span></button>
              </div>
            </div>
            <p className="atelier-title-hero" style={{ fontSize: '1.5rem', marginTop: '12px' }}>{t.start_time.substring(0,5)} - {t.end_time.substring(0,5)}</p>
            <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
               {(t.days || []).map(d => <span key={d} className="atelier-badge badge-primary" style={{ fontSize: '0.65rem' }}>{d.substring(0,3)}</span>)}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {(showTemplateModal || showEditTemplateModal) && (
          <div className="flex-center" style={{ position: 'fixed', inset: 0, zIndex: 100, padding: '20px' }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setShowTemplateModal(false); setShowEditTemplateModal(false); }} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="atelier-panel" style={{ position: 'relative', width: '100%', maxWidth: '500px', padding: '40px' }}>
              <h3 className="atelier-title-hero" style={{ fontSize: '1.5rem', marginBottom: '32px' }}>{showEditTemplateModal ? 'Edit' : 'New'} Shift Blueprint</h3>
              <form onSubmit={showEditTemplateModal ? handleUpdateTemplate : handleCreateTemplate} className="space-y-6">
                <div className="atelier-input-group">
                  <label className="atelier-label">BLUEPRINT NAME</label>
                  <input type="text" required value={showEditTemplateModal ? editTemplateData.name : newTemplate.name} onChange={e => showEditTemplateModal ? setEditTemplateData({...editTemplateData, name: e.target.value}) : setNewTemplate({...newTemplate, name: e.target.value})} className="atelier-input" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                   <div className="atelier-input-group">
                     <label className="atelier-label">START TIME</label>
                     <input type="time" required value={showEditTemplateModal ? editTemplateData.start_time : newTemplate.start_time} onChange={e => showEditTemplateModal ? setEditTemplateData({...editTemplateData, start_time: e.target.value}) : setNewTemplate({...newTemplate, start_time: e.target.value})} className="atelier-input" />
                   </div>
                   <div className="atelier-input-group">
                     <label className="atelier-label">END TIME</label>
                     <input type="time" required value={showEditTemplateModal ? editTemplateData.end_time : newTemplate.end_time} onChange={e => showEditTemplateModal ? setEditTemplateData({...editTemplateData, end_time: e.target.value}) : setNewTemplate({...newTemplate, end_time: e.target.value})} className="atelier-input" />
                   </div>
                </div>
                <DaySelector selectedDays={showEditTemplateModal ? editTemplateData.days : newTemplate.days} onToggle={(d) => toggleTemplateDay(d, showEditTemplateModal)} label="OPERATIONAL DAYS" />
                <div className="flex-center" style={{ gap: '12px', marginTop: '12px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{showEditTemplateModal ? 'Update' : 'Create'}</button>
                  <button type="button" onClick={() => { setShowTemplateModal(false); setShowEditTemplateModal(false); }} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Shifts;
