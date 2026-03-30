import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { LogIn, ShieldCheck } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { settings } = useAppData();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const result = login(email, password, ['admin', 'ustadz']);
    
    if (result.success) {
      navigate('/admin');
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <ShieldCheck size={48} style={{ color: 'var(--text-dark)', marginBottom: 16 }} />
          <h2 style={{ marginBottom: 8 }}>{settings.institutionName}</h2>
          <p style={{ color: 'var(--text-light)' }}>Admin & Ustadz Portal</p>
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: 16, textAlign: 'center', padding: 8, backgroundColor: 'var(--danger)20', borderRadius: 4 }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Email Address</label>
          <input 
            type="email" 
            placeholder="admin@sholat.com" 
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
            <LogIn size={20} /> Secure Login
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 13 }}>
          <a href="#" style={{ color: 'var(--primary-color)' }} onClick={(e) => { e.preventDefault(); navigate('/'); }}>
            ← Back to Portal Selection
          </a>
        </p>

      </div>
      <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text-light)', textAlign: 'center' }}>
        <strong>Demo Credentials:</strong><br />
        Admin: admin@sholat.com / admin<br />
        Ustadz: ustadz1@sholak.com / password123
      </div>
    </div>
  );
};

export default AdminLogin;
