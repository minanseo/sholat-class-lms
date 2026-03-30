import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const Ustadz = () => {
  const { ustadz, setUstadz, users } = useAppData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUstadz, setEditingUstadz] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', gender: 'male', whatsapp_number: ''
  });

  const handleOpenModal = (ust = null) => {
    if (ust) {
      setEditingUstadz(ust.id);
      setFormData(ust);
    } else {
      setEditingUstadz(null);
      setFormData({ name: '', gender: 'male', whatsapp_number: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const nowStr = new Date().toISOString();
    if (editingUstadz) {
      setUstadz(ustadz.map(s => s.id === editingUstadz ? { ...s, ...formData, updated_at: nowStr } : s));
    } else {
      setUstadz([...ustadz, { 
        ...formData, 
        id: `ustadz-${Date.now()}`, 
        user_id: `usr-ustadz-${Date.now()}`,
        created_at: nowStr,
        updated_at: nowStr
      }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this Ustadz?')) {
      setUstadz(ustadz.filter(s => s.id !== id));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="header-title">Ustadz Profile Data</h1>
          <p className="header-subtitle">Manage all teaching staff ({ustadz.length} total)</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Ustadz
        </button>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ minWidth: 600 }}>
            <thead>
              <tr>
                <th>No</th>
                <th>Ustadz Name</th>
                <th>Email Login (From Users Table)</th>
                <th>Gender</th>
                <th>WhatsApp</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ustadz.map((u, idx) => {
                const user = users.find(usr => usr.id === u.user_id);
                return (
                  <tr key={u.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td style={{ color: 'var(--primary-color)' }}>{user?.email || 'N/A'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{u.gender}</td>
                    <td style={{ color: 'var(--text-light)' }}>{u.whatsapp_number}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-outline" style={{ padding: '6px', marginRight: 8 }} onClick={() => handleOpenModal(u)}><Edit2 size={14}/></button>
                      <button className="btn btn-danger" style={{ padding: '6px' }} onClick={() => handleDelete(u.id)}><Trash2 size={14}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card" style={{ width: 400, margin: 0 }}>
            <h3>{editingUstadz ? 'Edit Ustadz' : 'Add Ustadz'}</h3>
            <div style={{ marginTop: 16 }}>
              <input type="text" placeholder="Ustadz Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              <input type="text" placeholder="WhatsApp Number" value={formData.whatsapp_number} onChange={e => setFormData({...formData, whatsapp_number: e.target.value})} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ustadz;
