import React, { createContext, useState, useEffect, useContext } from 'react';
import { generateMockDatabase, generateMockRecitations } from '../utils/mockData';

const AppDataContext = createContext();

export const AppProvider = ({ children }) => {
  // ERD Tables State
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [ustadz, setUstadz] = useState([]);
  const [classes, setClasses] = useState([]);
  const [recitations, setRecitations] = useState([]);
  const [settings, setSettings] = useState({
    institution_name: "Sholat Class Institute",
    logo_url: "SC",
    theme: "ocean" // ocean, emerald, sunset, purple, rose, midnight
  });

  useEffect(() => {
    const savedUsers = localStorage.getItem('sc_db_users');
    const savedStudents = localStorage.getItem('sc_db_students');
    const savedUstadz = localStorage.getItem('sc_db_ustadz');
    const savedClasses = localStorage.getItem('sc_db_classes');
    const savedRecitations = localStorage.getItem('sc_db_recitations');
    const savedSettings = localStorage.getItem('sc_db_settings');

    if (savedSettings) setSettings(JSON.parse(savedSettings));

    if (!savedUsers || !savedStudents || !savedUstadz || !savedClasses || !savedRecitations) {
      // Initialize full ERD mock database
      const db = generateMockDatabase();
      const recs = generateMockRecitations(db.students);
      
      setUsers(db.users);
      setUstadz(db.ustadz);
      setClasses(db.classes);
      setStudents(db.students);
      setRecitations(recs);
      
      localStorage.setItem('sc_db_users', JSON.stringify(db.users));
      localStorage.setItem('sc_db_ustadz', JSON.stringify(db.ustadz));
      localStorage.setItem('sc_db_classes', JSON.stringify(db.classes));
      localStorage.setItem('sc_db_students', JSON.stringify(db.students));
      localStorage.setItem('sc_db_recitations', JSON.stringify(recs));
    } else {
      setUsers(JSON.parse(savedUsers));
      setUstadz(JSON.parse(savedUstadz));
      setClasses(JSON.parse(savedClasses));
      setStudents(JSON.parse(savedStudents));
      setRecitations(JSON.parse(savedRecitations));
    }
  }, []);

  // Update localStorage whenever tables change
  useEffect(() => { if (users.length > 0) localStorage.setItem('sc_db_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { if (students.length > 0) localStorage.setItem('sc_db_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { if (ustadz.length > 0) localStorage.setItem('sc_db_ustadz', JSON.stringify(ustadz)); }, [ustadz]);
  useEffect(() => { if (classes.length > 0) localStorage.setItem('sc_db_classes', JSON.stringify(classes)); }, [classes]);
  useEffect(() => { if (recitations.length > 0) localStorage.setItem('sc_db_recitations', JSON.stringify(recitations)); }, [recitations]);

  useEffect(() => {
    localStorage.setItem('sc_db_settings', JSON.stringify(settings));
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  return (
    <AppDataContext.Provider value={{
      users, setUsers,
      students, setStudents,
      ustadz, setUstadz,
      classes, setClasses,
      recitations, setRecitations,
      settings, setSettings
    }}>
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => useContext(AppDataContext);
