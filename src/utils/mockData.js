import { subDays, format } from 'date-fns';

const NAMES = [
  "Ahmad Ali", "Fatimah Azzahra", "Muhammad Yusuf", "Aisyah Putri",
  "Umar bin Khattab", "Khadijah", "Ibrahim", "Zaynab",
  "Ali Zainal Abidin", "Hasan", "Husain", "Maryam",
  "Bilal", "Ruqayyah", "Uthman", "Asma", "Abu Bakar",
  "Safiyyah", "Hamzah", "Hafshah", "Zaid", "Juwayriyah",
  "Khalid", "Maimunah"
];

const USTADZ_NAMES = [
  "Ustadz Abdul Somad",
  "Ustadz Adi Hidayat",
  "Ustadzah Oki Setiana",
  "Ustadz Hanan Attaki",
  "Ustadz Khalid Basalamah",
  "Ustadzah Nabila"
];

const CLASSES_POOL = ["Halaqah Abu Bakar", "Halaqah Umar", "Halaqah Uthman", "Halaqah Ali"];

const PRAYERS = [
  "Niat Sholat", "Takbiratul Ihram & Doa Iftitah", "Al-Fatihah & Surah Pendek",
  "Ruku' & Tuma'ninah", "I'tidal & Tuma'ninah", "Sujud & Tuma'ninah",
  "Duduk Antara Dua Sujud", "Tasyahud Awal", "Tasyahud Akhir", "Salam"
];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomScore = () => Math.floor(Math.random() * 21) + 80;

const nowStr = new Date().toISOString();

// 1. Generate System Base (Users, Ustadz, Classes, Students)
export const generateMockDatabase = () => {
  const users = [];
  const ustadz = [];
  const classes = [];
  const students = [];
  
  // -- ADMIN USER --
  users.push({
    id: `usr-admin-1`,
    name: "System Admin",
    email: "admin@sholat.com",
    email_verified_at: nowStr,
    password: "admin",
    role: "admin",
    created_at: nowStr,
    updated_at: nowStr
  });

  // -- USTADZ USERS & PROFILES --
  USTADZ_NAMES.forEach((name, index) => {
    const usrId = `usr-ustadz-${index + 1}`;
    const ustId = `ustadz-${index + 1}`;
    
    users.push({
      id: usrId,
      name,
      email: `ustadz${index + 1}@sholak.com`,
      email_verified_at: nowStr,
      password: `password123`,
      role: `ustadz`,
      created_at: nowStr,
      updated_at: nowStr
    });

    ustadz.push({
      id: ustId,
      user_id: usrId,
      name,
      gender: name.includes("Ustadzah") ? "female" : "male",
      whatsapp_number: `+62812${Math.floor(10000000 + Math.random() * 90000000)}`,
      created_at: nowStr,
      updated_at: nowStr
    });
  });

  // -- CLASSES --
  // Let's create actual classes assigned to random ustadz
  CLASSES_POOL.forEach((cName, idx) => {
    classes.push({
      id: `cls-${idx + 1}`,
      name: cName,
      ustadz_id: getRandomElement(ustadz).id,
      created_at: nowStr,
      updated_at: nowStr
    });
  });

  // -- STUDENT USERS & PROFILES --
  for (let i = 1; i <= 100; i++) {
    const randomName = getRandomElement(NAMES) + " " + Math.floor(Math.random() * 100);
    const assignedClass = getRandomElement(classes);
    const assignedUstadzId = assignedClass.ustadz_id; // Directly bound by class in this mock setup (though schema allows decoupled)

    const usrId = `usr-std-${i}`;
    const stdId = `std-${i}`;

    users.push({
      id: usrId,
      name: randomName,
      email: `student${i}@sholak.com`,
      email_verified_at: nowStr, // Simulated as verified
      password: `password123`,
      role: `student`,
      created_at: nowStr,
      updated_at: nowStr
    });

    students.push({
      id: stdId,
      user_id: usrId,
      name: randomName,
      gender: Math.random() > 0.5 ? "male" : "female",
      class_id: assignedClass.id,
      ustadz_id: assignedUstadzId,
      whatsapp_number: `+62813${Math.floor(10000000 + Math.random() * 90000000)}`,
      created_at: nowStr,
      updated_at: nowStr
    });
  }

  return { users, ustadz, classes, students };
};

// 2. Generate Recitations independently to allow dynamic reloading
export const generateMockRecitations = (students) => {
  const recitations = [];
  const today = new Date();
  
  for (let i = 0; i < 5; i++) {
    const date = subDays(today, i);
    const dateString = format(date, 'yyyy-MM-dd');
    
    // Simulate ~80% submission rate daily
    students.forEach(student => {
      const isPresent = Math.random() > 0.2;
      let attendance = "absent";
      let grade = "naqis";
      let fluency_score = 0;
      let recitation_text = "";
      let notes = "No submission today.";
      
      if (isPresent) {
        const randAttend = Math.random();
        attendance = randAttend > 0.9 ? "late" : randAttend > 0.8 ? "excused" : "present";
        
        fluency_score = getRandomScore();
        if (fluency_score >= 90) grade = "mumtaz";
        else if (fluency_score >= 80) grade = "jayyid";
        else if (fluency_score >= 70) grade = "maqbul";
        else grade = "naqis";
        
        recitation_text = getRandomElement(PRAYERS);
        notes = "Good progress, keep practicing makhraj.";
      } else {
        const randAbsent = Math.random();
        attendance = randAbsent > 0.5 ? "sick" : randAbsent > 0.2 ? "absent" : "excused"; // using 'excused' for flu placeholder to match enum
      }

      recitations.push({
        id: `rec-${Date.now()}-${Math.random()}`,
        student_id: student.id,
        ustadz_id: student.ustadz_id,
        class_id: student.class_id,
        recitation_text,
        notes,
        grade,
        fluency_score,
        attendance,
        submission_date: dateString,
        created_at: nowStr,
        updated_at: nowStr
      });
    });
  }
  
  return recitations;
};
