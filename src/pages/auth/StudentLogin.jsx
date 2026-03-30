import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { User, LogIn } from 'lucide-react';

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { settings } = useAppData();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const result = login(email, password, ['student']);
    
    if (result.success) {
      navigate('/student');
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <User size={48} style={{ color: 'var(--primary-color)', marginBottom: 16 }} />
          <h2 style={{ marginBottom: 8 }}>{settings.institutionName}</h2>
          <p style={{ color: 'var(--text-light)' }}>Student Learning Portal</p>
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: 16, textAlign: 'center', padding: 8, backgroundColor: 'var(--danger)20', borderRadius: 4 }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Student Email</label>
          <input 
            type="email" 
            placeholder="student1@sholak.com" 
            value={email} 
            onChange={e => setEmail(e.target.value)}
            style={{ marginBottom: 16, width: '100%' }}
            required
          />

          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Password</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            style={{ marginBottom: 32, width: '100%' }}
            required
          />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
            <LogIn size={20} /> Login Securely
          </button>
        </form>

        <div style={{ marginTop: 24, padding: '16px 0', borderTop: '1px solid var(--sidebar-active)', textAlign: 'center', fontSize: 14 }}>
          Don't have an account? <br/>
          <button 
            className="btn btn-outline" 
            style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
            onClick={() => navigate('/auth/register')}
          >
            Register Student Profile
          </button>
        </div>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 13 }}>
          <a href="#" style={{ color: 'var(--primary-color)' }} onClick={(e) => { e.preventDefault(); navigate('/'); }}>
            ← Back to Portal Selection
          </a>
        </p>
      </div>
    </div>
  );
};

export default StudentLogin;
