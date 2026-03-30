import React from 'react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, AlertTriangle, CalendarDays, Award } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const StudentDashboard = () => {
  const { currentData, recitations } = useAppData();
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  // Find all recitations belonging to this student profile id
  const myRecitations = recitations.filter(r => r.student_id === currentUser.profile_id);
  const myRecent = [...myRecitations].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  const presentDays = myRecitations.filter(r => ['present', 'late'].includes(r.attendance)).length;
  const absentDays = myRecitations.filter(r => ['absent', 'excused', 'sick'].includes(r.attendance)).length;
  
  const scores = myRecitations.map(r => r.fluency_score).filter(s => s > 0);
  const averageScore = scores.length ? scores.reduce((sum, val) => sum + val, 0) / scores.length : 0;

  let achievement = 'Low';
  if (averageScore >= 90) achievement = 'Mumtaz';
  else if (averageScore >= 80) achievement = 'Jayyid';
  else if (averageScore >= 70) achievement = 'Maqbul';

  const StatBox = ({ title, value, icon, color }) => (
    <div className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16, marginBottom: 0 }}>
      {icon}
      <div>
        <div style={{ fontSize: 12, color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color }}>{value}</div>
      </div>
    </div>
  );

  return (
    <div>
      <h2 style={{ marginBottom: 4 }}>Assalamu'alaikum,</h2>
      <h1 className="header-title" style={{ color: 'var(--primary-color)' }}>{currentUser.name}</h1>
      <p className="header-subtitle">Track your learning progress</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatBox title="Present" value={presentDays} icon={<CheckCircle size={32} color="var(--success)" opacity={0.8}/>} color="var(--success)" />
        <StatBox title="Absent" value={absentDays} icon={<AlertTriangle size={32} color="var(--danger)" opacity={0.8}/>} color="var(--danger)" />
        <StatBox title="Avg Score" value={averageScore.toFixed(0)} icon={<Award size={32} color="var(--warning)" opacity={0.8}/>} color="var(--warning)" />
        <StatBox title="Rank Info" value={achievement} icon={<CalendarDays size={32} color="var(--primary-color)" opacity={0.8}/>} color="var(--primary-color)" />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--sidebar-active)', backgroundColor: 'var(--sidebar-active)' }}>
          <h3 style={{ fontSize: 16 }}>Recent Submissions</h3>
        </div>
        
        {myRecent.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-light)' }}>
            No submissions yet. Go to the Submit tab to record your first recitation.
          </div>
        ) : (
          <div>
            {myRecent.map((rec, idx) => (
              <div key={rec.id} style={{ 
                padding: 16, 
                borderBottom: idx < myRecent.length - 1 ? '1px solid var(--sidebar-active)' : 'none',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
              }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{rec.recitation_text}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{rec.notes}</div>
                  
                  {rec.grade === 'pending' ? (
                     <div style={{ marginTop: 8, display: 'inline-block', padding: '4px 8px', backgroundColor: 'var(--warning)20', color: 'var(--warning)', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                       Pending Ustadz Review
                     </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 12, backgroundColor: 'var(--success)20', color: 'var(--success)' }}>Score: {rec.fluency_score}</span>
                      <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 12, backgroundColor: 'var(--primary-color)20', color: 'var(--primary-color)', textTransform: 'capitalize' }}>{rec.attendance}</span>
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-light)', border: '1px solid var(--sidebar-active)', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>
                  {rec.submission_date}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
