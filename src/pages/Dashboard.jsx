import React from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Trophy, Users, BookOpen, Target } from 'lucide-react';

const COLORS = ['#0ea5e9', '#10b981', '#f97316', '#8b5cf6', '#f43f5e', '#6366f1'];

const Dashboard = () => {
  const { students: allStudents, recitations: allSubmissions, classes } = useAppData();
  const { currentUser } = useAuth();

  // Filter Data based on Role
  const students = currentUser?.role === 'ustadz' 
    ? allStudents.filter(s => s.ustadz_id === currentUser.profile_id) 
    : allStudents;
    
  const submissions = currentUser?.role === 'ustadz' 
    ? allSubmissions.filter(s => s.ustadz_id === currentUser.profile_id) 
    : allSubmissions;

  // Enhance classes
  const getClassName = (id) => classes.find(c => c.id === id)?.name || 'Unknown';

  // 1. Calculate Summary Boxes
  const totalStudents = students.length;
  // Let's generate a "best memorizer" arbitrarily based on highest average from last 5 days
  const averageSubmissions = submissions.length / Math.max(1, totalStudents);
  const averageScore = submissions.reduce((sum, sub) => sum + sub.fluency_score, 0) / Math.max(1, submissions.length);

  // 2. Compute Top 10 by grouping submissions
  const studentScores = {};
  submissions.forEach(sub => {
    if (!studentScores[sub.student_id]) {
      const parentStudent = students.find(s => s.id === sub.student_id);
      studentScores[sub.student_id] = { total: 0, count: 0, name: parentStudent?.name || 'Unknown', cl: getClassName(sub.class_id) };
    }
    studentScores[sub.student_id].total += sub.fluency_score;
    studentScores[sub.student_id].count += 1;
  });
  
  const top10 = Object.keys(studentScores)
    .map(id => ({ ...studentScores[id], avg: studentScores[id].total / studentScores[id].count }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10);

  // 3. Score Distribution
  const scoreCategories = { 'Mumtaz (90-100)': 0, 'Jayyid (80-89)': 0, 'Maqbul (70-79)': 0, 'Naqis (<70)': 0 };
  submissions.forEach(s => {
    if (s.fluency_score >= 90) scoreCategories['Mumtaz (90-100)']++;
    else if (s.fluency_score >= 80) scoreCategories['Jayyid (80-89)']++;
    else if (s.fluency_score >= 70) scoreCategories['Maqbul (70-79)']++;
    else scoreCategories['Naqis (<70)']++;
  });
  const scoreData = Object.keys(scoreCategories).map(name => ({ name, value: scoreCategories[name] }));

  // 4. Class Distribution
  const classDist = {};
  students.forEach(s => { 
    const cName = getClassName(s.class_id);
    classDist[cName] = (classDist[cName] || 0) + 1; 
  });
  const classData = Object.keys(classDist).map(name => ({ name, value: classDist[name] }));

  // 5. Avg Score per Class Graph
  const classScoreSum = {};
  submissions.forEach(sub => {
    const cName = getClassName(sub.class_id);
    if (!classScoreSum[cName]) classScoreSum[cName] = { total: 0, count: 0 };
    classScoreSum[cName].total += sub.fluency_score;
    classScoreSum[cName].count += 1;
  });
  const classScoreData = Object.keys(classScoreSum).map(name => ({
    name, AvgScore: Math.round(classScoreSum[name].total / classScoreSum[name].count)
  }));

  // Summary box UI component
  const SummaryBox = ({ title, value, icon, color }) => (
    <div className="card" style={{ flex: 1, padding: 24, display: 'flex', alignItems: 'center', gap: 16, marginBottom: 0 }}>
      <div style={{ backgroundColor: color + '20', padding: 16, borderRadius: '50%', color }}>
        {icon}
      </div>
      <div>
        <p style={{ color: 'var(--text-light)', fontSize: 13, textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>{title}</p>
        <h3 style={{ fontSize: 24 }}>{value}</h3>
      </div>
    </div>
  );

  return (
    <div>
      <h1 className="header-title">Data Visualization Dashboard</h1>
      <p className="header-subtitle">{currentUser?.role === 'ustadz' ? 'My Halaqah Performance Overview' : 'Institution Performance Overview'}</p>
      
      {/* 4 Summary Boxes */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 24, flexWrap: 'wrap' }}>
        <SummaryBox title={currentUser?.role === 'ustadz' ? 'My Students' : 'Total Students'} value={totalStudents} icon={<Users size={24} />} color="var(--primary-color)" />
        <SummaryBox title="Total Recitations" value={submissions.length} icon={<BookOpen size={24} />} color="var(--success)" />
        <SummaryBox title="Average Fluency" value={averageScore ? averageScore.toFixed(1) : 0} icon={<Target size={24} />} color="var(--warning)" />
        <SummaryBox title="Best Class" value={classScoreData.length > 0 ? classScoreData.sort((a,b)=>b.AvgScore-a.AvgScore)[0].name : "N/A"} icon={<Trophy size={24} />} color="var(--danger)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        
        {/* Graph: Student Score per class */}
        <div className="card">
          <h3 style={{ marginBottom: 24 }}>Average Performance per Class</h3>
          <div style={{ height: 300, minWidth: 0, minHeight: 0 }}>
            {classScoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={classScoreData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[50, 100]} />
                <Tooltip cursor={{fill: 'var(--bg-color)'}} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: 'var(--shadow-md)' }} />
                <Bar dataKey="AvgScore" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: 100 }}>No data</p>}
          </div>
        </div>

        {/* Top 10 Students */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>{currentUser?.role === 'ustadz' ? 'Top Ranking Students' : 'Top 10 Students (Memorization)'}</h3>
          <table style={{ width: '100%', fontSize: 14 }}>
            <thead>
              <tr>
                <th style={{ paddingBottom: 8, textAlign: 'left' }}>Rank</th>
                <th style={{ paddingBottom: 8, textAlign: 'left' }}>Student</th>
                <th style={{ paddingBottom: 8, textAlign: 'left' }}>Class</th>
                <th style={{ paddingBottom: 8, textAlign: 'right' }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {top10.length === 0 ? <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-light)', padding: 16 }}>No data</td></tr> : null}
              {top10.map((st, idx) => (
                <tr key={idx}>
                  <td style={{ paddingTop: 8, paddingBottom: 8, fontWeight: 600, color: 'var(--primary-color)' }}>#{idx + 1}</td>
                  <td>{st.name}</td>
                  <td>{st.cl}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{st.avg.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Score Distribution Pie */}
        <div className="card">
          <h3 style={{ marginBottom: 24 }}>Score Distribution</h3>
          <div style={{ height: 300 }}>
            {scoreData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={scoreData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {scoreData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: 100 }}>No recitations</p>}
          </div>
        </div>

        {/* Class Distribution Pie */}
        <div className="card">
          <h3 style={{ marginBottom: 24 }}>Class Distribution</h3>
          <div style={{ height: 300 }}>
            {classData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={classData} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label>
                    {classData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[(index+2) % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: 100 }}>No students</p>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
