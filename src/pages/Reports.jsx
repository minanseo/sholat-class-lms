import React, { useState, useRef } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Download, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { format, parseISO, isSameMonth } from 'date-fns';

const Reports = () => {
  const { students, ustadz, classes, recitations } = useAppData();
  const { currentUser } = useAuth();
  const reportRef = useRef();

  const [filterType, setFilterType] = useState('All'); // 'All', 'Daily'
  const [filterClass, setFilterClass] = useState('All');
  const [filterUstadz, setFilterUstadz] = useState(currentUser?.role === 'ustadz' ? currentUser.profile_id : 'All');

  // Apply Ustadz Role restrictions
  const roleStudents = currentUser?.role === 'ustadz' 
    ? students.filter(s => s.ustadz_id === currentUser.profile_id) 
    : students;

  const enrichedStudents = roleStudents.map(s => {
    const c = classes.find(cls => cls.id === s.class_id);
    return { ...s, className: c ? c.name : 'Unknown' };
  });

  const uniqueClasses = [...new Set(enrichedStudents.map(s => s.className))];

  // Derive monthly stats
  const now = new Date();
  const monthlyRecitations = recitations.filter(s => {
    try {
      return isSameMonth(parseISO(s.submission_date), now);
    } catch {
      return true; // fallback if parse fails
    }
  });

  // Calculate statistics per student mapping to attendance_summary and rankings conceptually
  const studentStats = enrichedStudents.map(student => {
    const subs = monthlyRecitations.filter(r => r.student_id === student.id);
    const presentDays = subs.filter(r => ['present', 'late'].includes(r.attendance)).length;
    const absentDays = subs.filter(r => ['absent', 'excused', 'sick'].includes(r.attendance)).length;
    const scores = subs.filter(r => r.fluency_score > 0).map(r => r.fluency_score);
    const avgScore = scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0;
    
    let memorizationAchievement = 'Low';
    if (avgScore >= 90) memorizationAchievement = 'Mumtaz (High)';
    else if (avgScore >= 80) memorizationAchievement = 'Jayyid (Good)';
    else if (avgScore >= 70) memorizationAchievement = 'Maqbul (Avg)';

    return {
      ...student,
      presentDays,
      absentDays,
      avgScore,
      memorizationAchievement,
      totalSubmissions: subs.length
    };
  });

  // Filter students
  const filteredStats = studentStats.filter(s => {
    const matchClass = filterClass === 'All' || s.className === filterClass;
    const matchUstadz = filterUstadz === 'All' || s.ustadz_id === filterUstadz;
    return matchClass && matchUstadz;
  });

  // Rank by avg score conceptually caching Rankings table logic
  filteredStats.sort((a,b) => b.avgScore - a.avgScore);

  const handleDownloadPDF = async () => {
    const element = reportRef.current;
    if (!element) return;
    
    element.style.padding = '20px';
    const canvas = await html2canvas(element, { scale: 2 });
    element.style.padding = '0px';

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(pdfHeight, pdf.internal.pageSize.getHeight()));
    pdf.save(`Sholat_Report_${format(now, 'MMM_yyyy')}.pdf`);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="header-title">{currentUser?.role === 'ustadz' ? 'My Halaqah Report' : 'Monthly Progress Report'}</h1>
          <p className="header-subtitle">Performance, attendance limits, and rankings</p>
        </div>
        <button className="btn btn-primary" onClick={handleDownloadPDF}>
          <Download size={18} /> Download PDF
        </button>
      </div>

      <div className="card" style={{ padding: 16 }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 24, padding: 16, backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-light)', marginBottom: 4 }}>Report Type</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ margin: 0 }}>
              <option value="All">Monthly Overview</option>
              <option value="Daily">Daily Activity Log</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-light)', marginBottom: 4 }}>Filter by Class</label>
            <select value={filterClass} onChange={e => setFilterClass(e.target.value)} style={{ margin: 0 }}>
              <option value="All">{currentUser?.role === 'ustadz' ? 'All My Classes' : 'All Classes (Halaqah)'}</option>
              {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {currentUser?.role === 'admin' && (
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-light)', marginBottom: 4 }}>Filter by Ustadz</label>
              <select value={filterUstadz} onChange={e => setFilterUstadz(e.target.value)} style={{ margin: 0 }}>
                <option value="All">All Ustadz</option>
                {ustadz.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          )}
        </div>

        {/* Report Content */}
        <div ref={reportRef} style={{ backgroundColor: 'var(--card-bg)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <h2 style={{ color: 'var(--text-dark)' }}>{currentUser?.role === 'ustadz' ? `${currentUser.name} - Progress Report` : 'Institution Progress Report'}</h2>
            <p style={{ color: 'var(--text-light)' }}>Month of {format(now, 'MMMM yyyy')} | Class: {filterClass}</p>
          </div>

          <table style={{ width: '100%', fontSize: 14 }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--sidebar-active)' }}>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Rank</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Participant Name</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Class</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Attd. (Pr / Ab)</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Avg Score</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-dark)' }}>Achievement</th>
              </tr>
            </thead>
            <tbody>
              {filteredStats.map((s, idx) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: idx < 3 ? 'var(--primary-color)' : 'inherit' }}>#{idx + 1}</td>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td><span style={{ fontSize: 12, opacity: 0.8 }}>{s.className}</span></td>
                  <td>
                    <span style={{ color: 'var(--success)', fontWeight: 600 }}>{s.presentDays}</span> / 
                    <span style={{ color: 'var(--danger)' }}> {s.absentDays}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{s.avgScore.toFixed(1)}</td>
                  <td>{s.memorizationAchievement}</td>
                </tr>
              ))}
              {filteredStats.length === 0 && <tr><td colSpan="6" style={{textAlign:'center', padding: 24, color: 'var(--text-light)'}}>No records found</td></tr>}
            </tbody>
          </table>
          <p style={{ marginTop: 16, fontSize: 12, color: 'var(--text-light)', textAlign: 'center' }}>
            * Generated on {format(now, 'dd MMM yyyy HH:mm')}.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
