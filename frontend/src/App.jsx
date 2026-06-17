import { useEffect, useState } from "react";
import {
  doctorProfile,
  initialNotifications,
  initialPatients,
  makeId,
  patientProfile
} from "./data.js";
import AuthScreen from "./AuthScreen.jsx";
import DoctorDashboard from "./DoctorDashboard.jsx";
import PatientDashboard from "./PatientDashboard.jsx";

function readStoredPatients() {
  try {
    const raw = localStorage.getItem("raayetak.patients");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (err) {
    // ignore
  }
  return initialPatients;
}

function readStoredTheme() {
  try {
    return localStorage.getItem("raayetak.theme") || "light";
  } catch (err) {
    return "light";
  }
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authError, setAuthError] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "", password: "", role: "patient" });
  const [patients, setPatients] = useState(readStoredPatients);
  const [selectedPatientId, setSelectedPatientId] = useState(() => {
    const list = readStoredPatients();
    return list[0]?.id || "";
  });
  const [newPatient, setNewPatient] = useState({ name: "", age: "", condition: "" });
  const [medicationDraft, setMedicationDraft] = useState({ name: "", dosage: "", times: "" });
  const [notifications, setNotifications] = useState(initialNotifications);
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    try {
      localStorage.setItem("raayetak.patients", JSON.stringify(patients));
    } catch (err) {
      // ignore
    }
  }, [patients]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("raayetak.theme", theme);
    } catch (err) {
      // ignore
    }
  }, [theme]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0] || null;

  function addPatient(event) {
    event.preventDefault();
    if (!session?.permissions.canAddPatients) return;
    const name = newPatient.name.trim();
    const age = Number(newPatient.age);
    const condition = newPatient.condition.trim();
    if (!name || !age || !condition) return;

    const computeRisk = (a, c) => {
      const n = c.toLowerCase();
      if (Number(a) >= 75 || n.includes("surgery")) return "High";
      if (Number(a) >= 60 || n.includes("diabetes")) return "Medium";
      return "Low";
    };

    const patient = {
      id: makeId("patient"),
      name,
      age,
      condition,
      riskLevel: computeRisk(age, condition),
      adherence: 90,
      hydration: "1.9L",
      sleep: "7h",
      nextVisit: "2026-06-24",
      note: "New patient added by doctor. Initial monitoring active.",
      email: "",
      phone: "",
      emergencyContact: { name: "", relation: "", phone: "" },
      medications: [],
      reminders: [],
      vitals: [],
      moodLogs: [],
      appointments: [],
      notes: [],
      achievements: [],
      report: {
        weeklyTrend: "Monitoring",
        riskScore: 60,
        incidents: 0,
        completedTasks: 0,
        missedTasks: 0
      }
    };
    setPatients((current) => [patient, ...current]);
    setSelectedPatientId(patient.id);
    setNewPatient({ name: "", age: "", condition: "" });
  }

  function removePatient(patientId) {
    if (!session?.permissions.canDeletePatients) return;
    setPatients((current) => {
      const updated = current.filter((item) => item.id !== patientId);
      if (selectedPatientId === patientId && updated[0]) {
        setSelectedPatientId(updated[0].id);
      }
      return updated;
    });
  }

  function addMedicationToPatient(event) {
    event.preventDefault();
    if (!session?.permissions.canEditMedications || !selectedPatient) return;
    const name = medicationDraft.name.trim();
    const dosage = medicationDraft.dosage.trim();
    const times = medicationDraft.times
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (!name || !dosage || !times.length) return;

    setPatients((current) =>
      current.map((patient) => {
        if (patient.id !== selectedPatient.id) return patient;
        const medication = {
          id: makeId("m"),
          name,
          dosage,
          times,
          status: "Scheduled",
          logs: []
        };
        const reminders = times.map((time) => ({
          id: makeId("r"),
          text: `Take ${name}`,
          time,
          type: "medication"
        }));
        return {
          ...patient,
          medications: [...patient.medications, medication],
          reminders: [...patient.reminders, ...reminders]
        };
      })
    );
    setMedicationDraft({ name: "", dosage: "", times: "" });
  }

  function markMedicationStatus(patientId, medicationId, status) {
    setPatients((current) =>
      current.map((patient) => {
        if (patient.id !== patientId) return patient;
        const medications = patient.medications.map((med) =>
          med.id === medicationId
            ? {
                ...med,
                status,
                logs: [
                  ...(med.logs || []),
                  {
                    id: makeId("log"),
                    status,
                    time: new Date().toISOString()
                  }
                ]
              }
            : med
        );
        let adherence = patient.adherence;
        if (status === "Taken") adherence = Math.min(100, adherence + 2);
        if (status === "Missed") adherence = Math.max(0, adherence - 4);
        return { ...patient, medications, adherence };
      })
    );

    if (status === "Missed") {
      setNotifications((current) => [
        {
          id: makeId("notif"),
          type: "alert",
          title: "Medication Missed",
          message: `A medication dose was marked as missed.`,
          time: "Just now",
          read: false
        },
        ...current
      ]);
    }
  }

  function handleLogin({ role, remember }) {
    if (role === "doctor") {
      setSession({
        user: doctorProfile,
        permissions: {
          canAddPatients: true,
          canDeletePatients: true,
          canEditMedications: true,
          canViewReports: true
        }
      });
    } else {
      setSession({
        user: patientProfile,
        permissions: {
          canAddPatients: false,
          canDeletePatients: false,
          canEditMedications: true,
          canViewReports: true
        }
      });
    }
    setAuthError("");
    if (remember) {
      try {
        localStorage.setItem("raayetak.rememberRole", role);
      } catch (err) {
        // ignore
      }
    }
  }

  function handleSignup({ name, email, role }) {
    if (role === "doctor") {
      setSession({
        user: { ...doctorProfile, name: name || doctorProfile.name, email },
        permissions: {
          canAddPatients: true,
          canDeletePatients: true,
          canEditMedications: true,
          canViewReports: true
        }
      });
    } else {
      setSession({
        user: { ...patientProfile, name: name || patientProfile.name, email },
        permissions: {
          canAddPatients: false,
          canDeletePatients: false,
          canEditMedications: true,
          canViewReports: true
        }
      });
    }
  }

  function handleLogout() {
    setSession(null);
  }

  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  if (!session) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        onSignup={handleSignup}
        initialMode="login"
      />
    );
  }

  if (session.user.role === "doctor") {
    return (
      <DoctorDashboard
        session={session}
        patients={patients}
        setPatients={setPatients}
        selectedPatient={selectedPatient}
        selectedPatientId={selectedPatientId}
        setSelectedPatientId={setSelectedPatientId}
        newPatient={newPatient}
        setNewPatient={setNewPatient}
        addPatient={addPatient}
        removePatient={removePatient}
        medicationDraft={medicationDraft}
        setMedicationDraft={setMedicationDraft}
        addMedicationToPatient={addMedicationToPatient}
        markMedicationStatus={markMedicationStatus}
        notifications={notifications}
        setNotifications={setNotifications}
        onLogout={handleLogout}
        onToggleTheme={toggleTheme}
        theme={theme}
      />
    );
  }

  return (
    <PatientDashboard
      session={session}
      patient={
        patients.find((item) => item.id === patientProfile.id) || patients[0]
      }
      setPatients={setPatients}
      markMedicationStatus={markMedicationStatus}
      notifications={notifications}
      setNotifications={setNotifications}
      onLogout={handleLogout}
      onToggleTheme={toggleTheme}
      theme={theme}
    />
  );
}
