import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Send, LogOut } from 'lucide-react';

const StudentLayout = () => {
  const { settings } = useAppData();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!currentUser || currentUser === 'admin') {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <h2>Unauthorized</h2>
        <p>Please login as a student.</p>
        <button className="btn btn-primary" onClick={() => navigate('/student/login')} style={{ marginTop: 16 }}>Go to Login</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: 'var(--bg-color)' }}>
      
      {/* Top Header */}
      <header style={{ padding: '16px 24px', backgroundColor: 'var(--card-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: 'var(--shadow-sm)', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="logo-circle" style={{ width: 40, height: 40, fontSize: 16, marginBottom: 0 }}>
            {settings.logoText}
          </div>
          <div style={{ fontWeight: 600 }}>{currentUser.studentName || 'Student Menu'}</div>
        </div>
        <button className="btn btn-outline" style={{ padding: '8px', border: 'none' }} onClick={handleLogout} title="Logout">
          <LogOut size={18} />
        </button>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', paddingBottom: '80px' }}>
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav style={{ 
        position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: 'var(--card-bg)', 
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-around',
        padding: '12px 0', paddingBottom: 'calc(12px + env(safe-area-inset-bottom))', zIndex: 10
      }}>
        <NavLink 
          to="/student"
          end
          style={({isActive}) => ({
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textDecoration: 'none',
            color: isActive ? 'var(--primary-color)' : 'var(--text-light)'
          })}
        >
          <LayoutDashboard size={24} />
          <span style={{ fontSize: 12, fontWeight: 500 }}>My Progress</span>
        </NavLink>

        <NavLink 
          to="/student/submit"
          style={({isActive}) => ({
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textDecoration: 'none',
            color: isActive ? 'var(--primary-color)' : 'var(--text-light)'
          })}
        >
          <Send size={24} />
          <span style={{ fontSize: 12, fontWeight: 500 }}>Submit</span>
        </NavLink>
      </nav>

    </div>
  );
};

export default StudentLayout;
