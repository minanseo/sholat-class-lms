import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppDataContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

// Components
import Layout from './components/Layout';
import StudentLayout from './components/StudentLayout';

// Pages - General
import Landing from './pages/Landing';

// Pages - Auth
import AdminLogin from './pages/auth/AdminLogin';
import StudentLogin from './pages/auth/StudentLogin';
import StudentRegister from './pages/auth/StudentRegister';

// Pages - Admin & Ustadz
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Ustadz from './pages/Ustadz';
import Submissions from './pages/Submissions';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

// Pages - Student
import StudentDashboard from './pages/student/Dashboard';
import StudentSubmit from './pages/student/Submit';

function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            
            <Route path="/auth/admin" element={<AdminLogin />} />
            <Route path="/auth/student" element={<StudentLogin />} />
            <Route path="/auth/register" element={<StudentRegister />} />
            
            {/* Student Protected Routes */}
            <Route path="/student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout />
              </ProtectedRoute>
            }>
              <Route index element={<StudentDashboard />} />
              <Route path="submit" element={<StudentSubmit />} />
            </Route>

            {/* Admin and Ustadz Protected Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin', 'ustadz']}>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="ustadz" element={<Ustadz />} />
              <Route path="submissions" element={<Submissions />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
