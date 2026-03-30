import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { User, ShieldCheck } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const { settings } = useAppData();

  const handleAdminSelect = () => {
    navigate('/auth/admin');
  };

  const handleStudentSelect = () => {
    navigate('/auth/student');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: 24, textAlign: 'center' }}>
      <div className="logo-circle" style={{ width: 80, height: 80, fontSize: 32, marginBottom: 24 }}>
        {settings.logoText}
      </div>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>{settings.institutionName}</h1>
      <p style={{ color: 'var(--text-light)', marginBottom: 48 }}>Welcome! Please select your portal.</p>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
        
        <div 
          className="card" 
          onClick={handleStudentSelect}
          style={{ width: 260, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'transform 0.2s', border: '2px solid transparent' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <div style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: 20, borderRadius: '50%', marginBottom: 16 }}>
            <User size={32} />
          </div>
          <h3>Student Portal</h3>
          <p style={{ color: 'var(--text-light)', fontSize: 13, marginTop: 8 }}>Submit recitations and check progress</p>
        </div>

        <div 
          className="card" 
          onClick={handleAdminSelect}
          style={{ width: 260, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'transform 0.2s', border: '2px solid transparent' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <div style={{ backgroundColor: 'var(--text-dark)', color: 'white', padding: 20, borderRadius: '50%', marginBottom: 16 }}>
            <ShieldCheck size={32} />
          </div>
          <h3>Admin Dashboard</h3>
          <p style={{ color: 'var(--text-light)', fontSize: 13, marginTop: 8 }}>Manage records and grade recitations</p>
        </div>

      </div>
    </div>
  );
};

export default Landing;
