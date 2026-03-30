import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, ClipboardCheck, BarChart3, Settings, LogOut } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const { settings } = useAppData();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  let navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
    { name: 'Student Data', icon: <Users size={20} />, path: '/admin/students' },
    { name: 'Ustadz Data', icon: <UserCog size={20} />, path: '/admin/ustadz' },
    { name: 'Submissions', icon: <ClipboardCheck size={20} />, path: '/admin/submissions' },
    { name: 'Monthly Reports', icon: <BarChart3 size={20} />, path: '/admin/reports' },
    { name: 'Settings', icon: <Settings size={20} />, path: '/admin/settings' },
  ];

  if (currentUser?.role === 'ustadz') {
    navItems = navItems.filter(item => 
      !['Ustadz Data', 'Settings'].includes(item.name)
    );
    // Rename Student Data to My Students for Ustadz
    const studentIdx = navItems.findIndex(i => i.name === 'Student Data');
    if(studentIdx !== -1) navItems[studentIdx].name = 'My Students';
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-circle">{settings.logoText}</div>
        <h2 className="institution-name">{settings.institutionName}</h2>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path} 
            end={item.path === '/admin'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 13, color: 'var(--text-light)', borderTop: '1px solid var(--sidebar-active)', paddingTop: 16 }}>
        <p style={{ fontWeight: 600 }}>{currentUser?.name}</p>
        <p style={{ textTransform: 'capitalize', marginBottom: 12 }}>{currentUser?.role}</p>
        <button className="btn btn-outline" style={{ padding: '4px 12px', fontSize: 12 }} onClick={handleLogout}>
          <LogOut size={14} style={{ marginRight: 6 }} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
