import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAppData } from './AppDataContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const { users, students, ustadz, setUsers, setStudents } = useAppData();

  useEffect(() => {
    const savedToken = localStorage.getItem('sc_token');
    const savedUser = localStorage.getItem('sc_currentUser');
    if (savedToken && savedUser) {
      setAuthToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (email, password, requiredRoles = []) => {
    // Check against users table
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return { success: false, message: 'Invalid credentials' };
    }

    if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
      return { success: false, message: 'Unauthorized role for this portal' };
    }

    let payload = { ...user }; // base JWT claims

    // Append relational context based on Role
    if (user.role === 'student') {
      const studentProfile = students.find(s => s.user_id === user.id);
      if (studentProfile) Object.assign(payload, { profile_id: studentProfile.id, class_id: studentProfile.class_id, ustadz_id: studentProfile.ustadz_id });
    } else if (user.role === 'ustadz') {
      const ustadzProfile = ustadz.find(u => u.user_id === user.id);
      if (ustadzProfile) Object.assign(payload, { profile_id: ustadzProfile.id });
    }

    initSession(payload);
    return { success: true, role: user.role };
  };

  // Mock ERD Registration Flow
  const registerStudent = (email, name, password, classId, ustadzId) => {
    return new Promise((resolve) => {
      // Simulate API latency
      setTimeout(() => {
        if (users.find(u => u.email === email)) {
            resolve({ success: false, message: "Email already exists" });
            return;
        }

        const nowStr = new Date().toISOString();
        const newUser = {
          id: `usr-std-${Date.now()}`,
          name,
          email,
          email_verified_at: nowStr,
          password,
          role: 'student',
          created_at: nowStr,
          updated_at: nowStr
        };

        const newStudent = {
          id: `std-${Date.now()}`,
          user_id: newUser.id,
          name,
          gender: 'male',
          class_id: classId,
          ustadz_id: ustadzId,
          whatsapp_number: '',
          created_at: nowStr,
          updated_at: nowStr
        };

        setUsers(prev => [newUser, ...prev]);
        setStudents(prev => [newStudent, ...prev]);

        resolve({ success: true });
      }, 1500);
    });
  };

  const initSession = (userPayload) => {
    const fakeJwt = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify(userPayload))}.signature`;
    setAuthToken(fakeJwt);
    setCurrentUser(userPayload);
    localStorage.setItem('sc_token', fakeJwt);
    localStorage.setItem('sc_currentUser', JSON.stringify(userPayload));
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    localStorage.removeItem('sc_token');
    localStorage.removeItem('sc_currentUser');
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      authToken,
      login,
      registerStudent,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
