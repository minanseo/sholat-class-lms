import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const Students = () => {
  const { students, setStudents, classes, ustadz } = useAppData();
  const { currentUser } = useAuth();
  
  const [filterClass, setFilterClass] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 15;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', gender: 'male', class_id: '', ustadz_id: '', whatsapp_number: ''
  });

  // Apply Ustadz Role restrictions (Ustadz can only see students mapped to them)
  const roleStudents = currentUser?.role === 'ustadz' 
    ? students.filter(s => s.ustadz_id === currentUser.profile_id) 
    : students;

  // Enhance roleStudents with relation names for UI
  const enrichedStudents = roleStudents.map(s => {
    const c = classes.find(cls => cls.id === s.class_id);
    const u = ustadz.find(ust => ust.id === s.ustadz_id);
    return {
      ...s,
      className: c ? c.name : 'Unknown',
      ustadzName: u ? u.name : 'Unknown'
    };
  });

  const uniqueClassNames = [...new Set(enrichedStudents.map(s => s.className))];

  // Filtering
  const filteredStudents = enrichedStudents.filter(s => {
    const matchClass = filterClass === 'All' || s.className === filterClass;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    return matchClass && matchSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);
  const currentData = filteredStudents.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleOpenModal = (student = null) => {
    if (student) {
      setEditingStudent(student.id);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({ 
        name: '', 
        gender: 'male', 
        class_id: classes.length > 0 ? classes[0].id : '', 
        ustadz_id: ustadz.length > 0 ? ustadz[0].id : '', 
        whatsapp_number: '' 
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const nowStr = new Date().toISOString();
    if (editingStudent) {
      setStudents(students.map(s => s.id === editingStudent ? { 
        ...s, ...formData, updated_at: nowStr 
      } : s));
    } else {
      setStudents([...students, { 
        ...formData, 
        id: `std-${Date.now()}`, 
        user_id: `usr-std-${Date.now()}`, // Requires proper user mock insertion too, but for UI view simplicity
        created_at: nowStr, 
        updated_at: nowStr 
      }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="header-title">{currentUser?.role === 'ustadz' ? 'My Assigned Students' : 'Student Profile Data'}</h1>
          <p className="header-subtitle">Manage records ({roleStudents.length} total)</p>
        </div>
        {currentUser?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <Plus size={18} /> Add Student
          </button>
        )}
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-light)' }} />
            <input 
              type="text" 
              placeholder="Search student..." 
              value={search} 
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              style={{ paddingLeft: 38, marginBottom: 0 }}
            />
          </div>
          <select 
            value={filterClass} 
            onChange={e => { setFilterClass(e.target.value); setCurrentPage(1); }}
            style={{ width: '250px', marginBottom: 0 }}
          >
            <option value="All">All Classes</option>
            {uniqueClassNames.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Class</th>
                <th>Assigned Ustadz</th>
                <th>WhatsApp</th>
                {currentUser?.role === 'admin' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {currentData.length === 0 ? <tr><td colSpan="7" style={{textAlign:'center', padding: 24, color: 'var(--text-light)'}}>No students found.</td></tr> : null}
              {currentData.map((s, idx) => (
                <tr key={s.id}>
                  <td>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{s.gender}</td>
                  <td><span style={{ padding: '4px 8px', backgroundColor: 'var(--bg-color)', borderRadius: 12, fontSize: 13 }}>{s.className}</span></td>
                  <td>{s.ustadzName}</td>
                  <td style={{ color: 'var(--text-light)' }}>{s.whatsapp_number}</td>
                  {currentUser?.role === 'admin' && (
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-outline" style={{ padding: '6px', marginRight: 8 }} onClick={() => handleOpenModal(s)}><Edit2 size={14}/></button>
                      <button className="btn btn-danger" style={{ padding: '6px' }} onClick={() => handleDelete(s.id)}><Trash2 size={14}/></button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <span style={{ fontSize: 14, color: 'var(--text-light)' }}>
            Showing {filteredStudents.length ? (currentPage - 1) * rowsPerPage + 1 : 0} to {Math.min(currentPage * rowsPerPage, filteredStudents.length)} of {filteredStudents.length} entries
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              className="btn btn-outline" 
              disabled={currentPage === 1} 
              onClick={() => setCurrentPage(p => p - 1)}
            >Prev</button>
            <button 
              className="btn btn-outline" 
              disabled={currentPage === totalPages || totalPages === 0} 
              onClick={() => setCurrentPage(p => p + 1)}
            >Next</button>
          </div>
        </div>
      </div>

      {isModalOpen && currentUser?.role === 'admin' && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card" style={{ width: 400, margin: 0 }}>
            <h3>{editingStudent ? 'Edit Student' : 'Add Student'}</h3>
            <div style={{ marginTop: 16 }}>
              <input type="text" placeholder="Student Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              <select value={formData.class_id} onChange={e => setFormData({...formData, class_id: e.target.value})}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={formData.ustadz_id} onChange={e => setFormData({...formData, ustadz_id: e.target.value})}>
                <option value="">Select Ustadz</option>
                {ustadz.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <input type="text" placeholder="WhatsApp Number" value={formData.whatsapp_number} onChange={e => setFormData({...formData, whatsapp_number: e.target.value})} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
