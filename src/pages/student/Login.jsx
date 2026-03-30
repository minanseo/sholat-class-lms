import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Search } from 'lucide-react';

const Login = () => {
  const { students, setCurrentUser, settings } = useAppData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filteredStudents = search.trim() === '' ? [] : students.filter(s => 
    s.studentName.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 5); // Show top 5 matches

  const handleSelectStudent = (student) => {
    setCurrentUser(student);
    navigate('/student');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: 24, backgroundColor: 'var(--bg-color)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, textAlign: 'center', padding: '32px 24px' }}>
        <h2 style={{ marginBottom: 8 }}>{settings.institutionName}</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: 32 }}>Student Identification</p>

        <div style={{ position: 'relative', textAlign: 'left', marginBottom: 24 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Search Your Name</label>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
            <input 
              type="text" 
              placeholder="Start typing..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 38, marginBottom: 0 }}
              autoFocus
            />
          </div>

          {search.trim() !== '' && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'var(--card-bg)', boxShadow: 'var(--shadow-md)', borderRadius: 'var(--radius-sm)', zIndex: 10, marginTop: 4, overflow: 'hidden' }}>
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <div 
                    key={student.id} 
                    onClick={() => handleSelectStudent(student)}
                    style={{ padding: '12px 16px', borderBottom: '1px solid var(--sidebar-active)', cursor: 'pointer', transition: 'background-color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-color)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div style={{ fontWeight: 600 }}>{student.studentName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{student.className}</div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '12px 16px', color: 'var(--text-light)', fontSize: 14 }}>No students found.</div>
              )}
            </div>
          )}
        </div>
        
        <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/')}>
          Go Back
        </button>
      </div>
    </div>
  );
};

export default Login;
