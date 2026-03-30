import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { MinusSquare, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const Submissions = () => {
  const { students, ustadz, classes, recitations, setRecitations } = useAppData();
  const { currentUser } = useAuth();
  
  const [filterClass, setFilterClass] = useState('All');
  const [filterUstadz, setFilterUstadz] = useState(currentUser?.role === 'ustadz' ? currentUser.profile_id : 'All');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingRecitationId, setEditingRecitationId] = useState(null);

  const [formData, setFormData] = useState({
    recitation_text: '',
    notes: '',
    attendance: 'present',
    fluency_score: 100,
  });

  // Apply Ustadz Role restrictions
  const roleStudents = currentUser?.role === 'ustadz' 
    ? students.filter(s => s.ustadz_id === currentUser.profile_id) 
    : students;
    
  const roleRecitations = currentUser?.role === 'ustadz'
    ? recitations.filter(s => s.ustadz_id === currentUser.profile_id)
    : recitations;

  const enrichedStudents = roleStudents.map(s => {
    const c = classes.find(cls => cls.id === s.class_id);
    const u = ustadz.find(ust => ust.id === s.ustadz_id);
    return { ...s, className: c ? c.name : 'Unknown', ustadzName: u ? u.name : 'Unknown' };
  });

  const uniqueClasses = [...new Set(enrichedStudents.map(s => s.className))];

  const filteredStudents = enrichedStudents.filter(s => {
    const matchClass = filterClass === 'All' || s.className === filterClass;
    const matchUstadz = filterUstadz === 'All' || s.ustadz_id === filterUstadz;
    return matchClass && matchUstadz;
  });

  const pendingSubmissions = roleRecitations.filter(s => s.grade === 'pending');

  const handleMinus5 = () => {
    setFormData(prev => ({
      ...prev,
      fluency_score: Math.max(0, prev.fluency_score - 5)
    }));
  };

  const getCategory = (score) => {
    if (score >= 90) return { label: 'Mumtaz (Excellent)', color: 'var(--success)', grade: 'mumtaz' };
    if (score >= 80) return { label: 'Jayyid (Good)', color: 'var(--primary-color)', grade: 'jayyid' };
    if (score >= 70) return { label: 'Maqbul (Acceptable)', color: 'var(--warning)', grade: 'maqbul' };
    return { label: 'Naqis (Poor)', color: 'var(--danger)', grade: 'naqis' };
  };

  const loadPendingSubmission = (rec) => {
    const student = enrichedStudents.find(s => s.id === rec.student_id);
    if (student) setSelectedStudent(student);
    
    setEditingRecitationId(rec.id);
    setFormData({
      recitation_text: rec.recitation_text || '',
      notes: rec.notes || '',
      attendance: rec.attendance || 'present',
      fluency_score: 100, // Reset to 100 for grading
    });
  };

  const handleSave = () => {
    if (!selectedStudent || !formData.recitation_text) {
      alert('Please select a student and enter the recitation details!');
      return;
    }

    const { grade } = getCategory(formData.fluency_score);
    const nowStr = new Date().toISOString();
    
    if (editingRecitationId) {
      setRecitations(recitations.map(r => 
        r.id === editingRecitationId 
          ? { ...r, ...formData, grade, fluency_score: formData.fluency_score, updated_at: nowStr } 
          : r
      ));
      alert('Pending submission graded successfully!');
    } else {
      const newRecitation = {
        id: `rec-${Date.now()}`,
        student_id: selectedStudent.id,
        ustadz_id: selectedStudent.ustadz_id,
        class_id: selectedStudent.class_id,
        recitation_text: formData.recitation_text,
        notes: formData.notes,
        grade,
        fluency_score: formData.fluency_score,
        attendance: formData.attendance,
        submission_date: format(new Date(), 'yyyy-MM-dd'),
        created_at: nowStr,
        updated_at: nowStr
      };
      setRecitations([newRecitation, ...recitations]);
      alert('Submission recorded successfully!');
    }
    
    setSelectedStudent(null);
    setEditingRecitationId(null);
    setFormData({ recitation_text: '', notes: '', attendance: 'present', fluency_score: 100 });
  };

  const categoryInfo = getCategory(formData.fluency_score);

  return (
    <div>
      <h1 className="header-title">Sholat Recitation Submission</h1>
      <p className="header-subtitle">Grade pending submissions or record new ones</p>

      {/* Pending Submissions Alert Box */}
      {pendingSubmissions.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid var(--warning)', backgroundColor: 'var(--bg-color)', marginBottom: 24 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--warning)', marginBottom: 12 }}>
            <AlertCircle size={20} /> {pendingSubmissions.length} Pending Submissions from Students
          </h3>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
            {pendingSubmissions.map(rec => {
               const st = students.find(s=>s.id === rec.student_id);
               return (
                <div 
                  key={rec.id} 
                  onClick={() => loadPendingSubmission(rec)}
                  style={{ 
                    minWidth: 200, padding: 12, backgroundColor: 'var(--card-bg)', 
                    border: `1px solid ${editingRecitationId === rec.id ? 'var(--primary-color)' : 'var(--sidebar-active)'}`, 
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    boxShadow: editingRecitationId === rec.id ? '0 0 0 2px var(--primary-color)' : 'none'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--primary-color)' }}>{st?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {rec.recitation_text}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 8 }}>{rec.submission_date}</div>
                </div>
               );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 24, flexDirection: 'row', alignItems: 'flex-start' }}>
        
        {/* Left: Student Selection */}
        <div className="card" style={{ flex: 1, minWidth: 300, opacity: editingRecitationId ? 0.5 : 1, pointerEvents: editingRecitationId ? 'none' : 'auto' }}>
          <h3 style={{ marginBottom: 16 }}>1. Select Student (Manual)</h3>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <select value={filterClass} onChange={e => setFilterClass(e.target.value)}>
              <option value="All">All Classes</option>
              {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {currentUser?.role === 'admin' ? (
              <select value={filterUstadz} onChange={e => setFilterUstadz(e.target.value)}>
                <option value="All">All Ustadz</option>
                {ustadz.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            ) : (
              <select disabled>
                <option>{currentUser.name}</option>
              </select>
            )}
          </div>
          
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {filteredStudents.map(student => (
              <div 
                key={student.id} 
                onClick={() => { setSelectedStudent(student); setEditingRecitationId(null); }}
                style={{ 
                  padding: '12px 16px', 
                  border: `1px solid ${selectedStudent?.id === student.id && !editingRecitationId ? 'var(--primary-color)' : 'var(--sidebar-active)'}`,
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: 8,
                  cursor: 'pointer',
                  backgroundColor: selectedStudent?.id === student.id && !editingRecitationId ? 'var(--primary-color)' : 'transparent',
                  color: selectedStudent?.id === student.id && !editingRecitationId ? 'white' : 'inherit',
                  transition: 'all 0.1s'
                }}
              >
                <div style={{ fontWeight: 600 }}>{student.name}</div>
                <div style={{ fontSize: 13, opacity: 0.8 }}>{student.className}</div>
              </div>
            ))}
            {filteredStudents.length === 0 && <p style={{ color: 'var(--text-light)' }}>No students found.</p>}
          </div>
        </div>

        {/* Right: Submission Form */}
        <div className="card" style={{ flex: 1, minWidth: 400 }}>
          <h3 style={{ marginBottom: 16 }}>{editingRecitationId ? '2. Grade Pending Request' : '2. Record Form'}</h3>
          
          {selectedStudent ? (
            <div style={{ marginBottom: 24, padding: 16, backgroundColor: editingRecitationId ? 'var(--warning)20' : 'var(--bg-color)', borderRadius: 'var(--radius-sm)' }}>
              <strong>{editingRecitationId ? 'Grading for: ' : 'Recording for: '} </strong> 
              <span style={{ color: 'var(--primary-color)' }}>{selectedStudent.name}</span>
              {editingRecitationId && (
                <button 
                  onClick={() => { setEditingRecitationId(null); setSelectedStudent(null); setFormData({recitation_text:'',notes:'',attendance:'present',fluency_score:100}); }}
                  className="btn btn-outline" style={{ float: 'right', padding: '4px 8px', fontSize: 12 }}>
                  Cancel Grading
                </button>
              )}
            </div>
          ) : (
            <div style={{ marginBottom: 24, color: 'var(--danger)' }}>← Please select a student or a pending request first</div>
          )}

          <div style={{ opacity: selectedStudent ? 1 : 0.5, pointerEvents: selectedStudent ? 'auto' : 'none' }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Recitation (Bacaan) *</label>
            <input 
              type="text" 
              placeholder="e.g. Al-Fatihah, Tasyahud Awal..." 
              value={formData.recitation_text} 
              onChange={e => setFormData({...formData, recitation_text: e.target.value})} 
            />

            <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Notes</label>
            <textarea 
              placeholder="Teacher's notes..." 
              rows="3"
              value={formData.notes} 
              onChange={e => setFormData({...formData, notes: e.target.value})} 
            />

            <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Attendance</label>
            <select value={formData.attendance} onChange={e => setFormData({...formData, attendance: e.target.value})}>
              <option value="present">Present</option>
              <option value="excused">Excused (Izin)</option>
              <option value="late">Late (Terlambat)</option>
              <option value="absent">Absent (Alpa)</option>
              <option value="sick">Sick (Sakit)</option>
            </select>

            {formData.attendance === 'present' || formData.attendance === 'late' ? (
              <div style={{ marginTop: 24, padding: 24, border: '1px solid var(--sidebar-active)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <h4 style={{ marginBottom: 16 }}>Fluency Score</h4>
                <div style={{ fontSize: 48, fontWeight: 700, color: categoryInfo.color }}>
                  {formData.fluency_score}
                </div>
                <div style={{ fontSize: 20, fontWeight: 600, color: categoryInfo.color, marginBottom: 24 }}>
                  {categoryInfo.label}
                </div>
                <button 
                  className="btn btn-danger" 
                  onClick={handleMinus5} 
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  <MinusSquare size={20} /> -5 Mistake Deduction
                </button>
              </div>
            ) : null}

            <button 
              className="btn btn-primary" 
              onClick={handleSave} 
              style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 24, fontSize: 16 }}
            >
              <CheckCircle size={20} /> {editingRecitationId ? 'Submit Grade' : 'Submit Recitation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Submissions;
