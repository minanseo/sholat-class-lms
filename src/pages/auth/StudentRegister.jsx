import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Mail, CheckCircle, ShieldAlert } from 'lucide-react';

const StudentRegister = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', classId: '', ustadzId: '' });
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const { registerStudent } = useAuth();
  const { ustadz, classes, users, settings } = useAppData();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.classId || !formData.ustadzId) {
      alert("Please fill all fields.");
      return;
    }

    if (users.find(u => u.email === formData.email)) {
      alert("Email is already registered! Please login.");
      return;
    }

    setIsVerifying(true);
    
    // Attempt registration mapping via ids
    const result = await registerStudent(formData.email, formData.name, formData.password, formData.classId, formData.ustadzId);
    
    if (result.success) {
      setIsVerifying(false);
      setIsVerified(true);
    } else {
      setIsVerifying(false);
      alert(result.message);
    }
  };

  if (isVerified) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
        <div className="card" style={{ width: '100%', maxWidth: 400, padding: '32px 24px', textAlign: 'center' }}>
          <CheckCircle size={64} style={{ color: 'var(--success)', marginBottom: 24, margin: '0 auto' }} />
          <h2>Email Verified!</h2>
          <p style={{ color: 'var(--text-light)', marginTop: 16, marginBottom: 32 }}>
            Your simulated email verification was successful. Your account has been securely created.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/auth/student')} style={{ width: '100%', justifyContent: 'center' }}>
            Proceed to Login
          </button>
        </div>
      </div>
    );
  }

  if (isVerifying) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
        <div className="card" style={{ width: '100%', maxWidth: 400, padding: '32px 24px', textAlign: 'center' }}>
          <Mail size={64} style={{ color: 'var(--primary-color)', marginBottom: 24, margin: '0 auto', animation: 'bounce 2s infinite' }} />
          <h2>Sending Verification...</h2>
          <p style={{ color: 'var(--text-light)', marginTop: 16, marginBottom: 32 }}>
            Please imagine receiving an OTP via email to {formData.email}. We are securely confirming your identity now.
          </p>
          <div style={{ padding: 16, backgroundColor: 'var(--warning)20', color: 'var(--warning)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
            <ShieldAlert size={32} />
            <span style={{ fontSize: 13 }}>Mock verification in progress. Wait 2 seconds...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 450, padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2 style={{ marginBottom: 8 }}>{settings.institutionName}</h2>
          <p style={{ color: 'var(--text-light)' }}>Secure Student Registration</p>
        </div>

        <form onSubmit={handleRegister}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Full Name</label>
              <input type="text" placeholder="John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%' }} required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Target Halaqah</label>
              <select value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} style={{ width: '100%' }} required>
                <option value="">Select...</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Assign Ustadz</label>
          <select value={formData.ustadzId} onChange={e => setFormData({...formData, ustadzId: e.target.value})} style={{ marginBottom: 16, width: '100%' }} required>
            <option value="">Select your assigned teacher...</option>
            {ustadz.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>

          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Email Address (Requires Verification)</label>
          <input type="email" placeholder="student@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={{ marginBottom: 16, width: '100%' }} required />

          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Password</label>
          <input type="password" placeholder="Min 8 characters" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ marginBottom: 32, width: '100%' }} required />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
            Register & Send Verification
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--text-light)' }}>
          Already registered? <a href="#" style={{ color: 'var(--primary-color)' }} onClick={(e) => { e.preventDefault(); navigate('/auth/student'); }}>Log in here</a>.
        </p>

      </div>
    </div>
  );
};

export default StudentRegister;
