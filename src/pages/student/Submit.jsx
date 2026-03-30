import React, { useState } from 'react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Send } from 'lucide-react';
import { format } from 'date-fns';

const StudentSubmit = () => {
  const { recitations, setRecitations } = useAppData();
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    recitation_text: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.recitation_text) return;

    const nowStr = new Date().toISOString();
    const newSubmission = {
      id: `rec-${Date.now()}`,
      student_id: currentUser.profile_id,
      ustadz_id: currentUser.ustadz_id,
      class_id: currentUser.class_id,
      recitation_text: formData.recitation_text,
      notes: "Student submitted independently: " + formData.notes,
      grade: 'pending',
      fluency_score: 0,
      attendance: 'present',
      submission_date: format(new Date(), 'yyyy-MM-dd'),
      created_at: nowStr,
      updated_at: nowStr
    };

    setRecitations([newSubmission, ...recitations]);
    alert('Recitation successfully submitted to your Ustadz for review!');
    setFormData({ recitation_text: '', notes: '' });
  };

  return (
    <div>
      <h1 className="header-title">Submit Recitation</h1>
      <p className="header-subtitle">Send your practice logs securely to your Ustadz</p>

      <div className="card" style={{ padding: 24 }}>
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>What did you recite today? *</label>
          <input 
            type="text" 
            placeholder="e.g. Surat Al-Mulk verse 1-5" 
            value={formData.recitation_text}
            onChange={e => setFormData({...formData, recitation_text: e.target.value})}
            style={{ width: '100%', marginBottom: 16 }}
            required
          />

          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Additional Notes (Optional)</label>
          <textarea 
            placeholder="Any difficulties, reflections, or questions for your Ustadz..." 
            rows="4"
            value={formData.notes}
            onChange={e => setFormData({...formData, notes: e.target.value})}
            style={{ width: '100%', marginBottom: 24 }}
          />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
            <Send size={18} /> Submit to Ustadz
          </button>
        </form>
      </div>

      <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text-light)', textAlign: 'center', padding: '0 16px' }}>
        <strong>Note:</strong> Once submitted, your Ustadz will receive a pending request to verify your recitation and officially grade your fluency score.
      </div>
    </div>
  );
};

export default StudentSubmit;
