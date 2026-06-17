export const loginCredentials = {
  doctor: { email: "doctor@raayetak.demo", password: "Doctor@123" },
  patient: { email: "patient@raayetak.demo", password: "Patient@123" }
};

export const doctorProfile = {
  id: "doctor-1",
  name: "Dr. Sarah Nader",
  role: "doctor",
  specialty: "Internal Medicine"
};

export const patientProfile = {
  id: "patient-100",
  name: "Omar Hassan",
  role: "patient",
  age: 54,
  condition: "Post-surgery Recovery",
  email: "patient@raayetak.demo",
  phone: "+20 100 123 4567",
  emergencyContact: {
    name: "Layla Hassan",
    relation: "Spouse",
    phone: "+20 100 765 4321"
  }
};

export const initialPatients = [
  {
    id: "patient-100",
    name: "Omar Hassan",
    age: 54,
    condition: "Post-surgery Recovery",
    riskLevel: "High",
    adherence: 82,
    hydration: "1.8L",
    sleep: "6h",
    nextVisit: "2026-06-20",
    note: "Monitor wound pain and mobility progression.",
    email: "patient@raayetak.demo",
    phone: "+20 100 123 4567",
    emergencyContact: {
      name: "Layla Hassan",
      relation: "Spouse",
      phone: "+20 100 765 4321"
    },
    medications: [
      { id: "m-100", name: "Pain Relief", dosage: "500mg", times: ["08:00", "16:00"], status: "On Track", logs: [] },
      { id: "m-101", name: "Antibiotic", dosage: "250mg", times: ["12:00", "20:00"], status: "On Track", logs: [] }
    ],
    reminders: [
      { id: "r-100", text: "Take Pain Relief", time: "08:00", type: "medication" },
      { id: "r-101", text: "Evening vitals check", time: "19:00", type: "care" }
    ],
    vitals: [
      { id: "v-1", date: "2026-06-10", bp: "130/85", heartRate: 78, glucose: 110, weight: 82 },
      { id: "v-2", date: "2026-06-12", bp: "128/82", heartRate: 76, glucose: 108, weight: 81.5 },
      { id: "v-3", date: "2026-06-14", bp: "126/80", heartRate: 74, glucose: 105, weight: 81 },
      { id: "v-4", date: "2026-06-16", bp: "124/78", heartRate: 72, glucose: 102, weight: 80.5 }
    ],
    moodLogs: [
      { id: "mo-1", date: "2026-06-16", mood: "Good", score: 4, note: "Feeling better today." }
    ],
    appointments: [
      { id: "a-1", date: "2026-06-20", time: "10:00", doctor: "Dr. Sarah Nader", type: "Follow-up", notes: "Wound check" }
    ],
    notes: [
      { id: "n-1", author: "Dr. Sarah Nader", date: "2026-06-16", text: "Patient responding well to antibiotics." }
    ],
    achievements: [
      { id: "ach-1", name: "7-Day Streak", description: "Took all medications on time for 7 days", icon: "Flame" },
      { id: "ach-2", name: "Hydration Hero", description: "Met hydration goal 5 days in a row", icon: "Droplet" }
    ],
    report: {
      weeklyTrend: "Improving",
      riskScore: 78,
      incidents: 1,
      completedTasks: 11,
      missedTasks: 2
    }
  },
  {
    id: "patient-101",
    name: "Mona Youssef",
    age: 47,
    condition: "Diabetes Type 2",
    riskLevel: "Medium",
    adherence: 91,
    hydration: "2.4L",
    sleep: "7h",
    nextVisit: "2026-06-22",
    note: "Glucose stable, continue insulin schedule.",
    email: "mona@raayetak.demo",
    phone: "+20 100 555 1212",
    emergencyContact: {
      name: "Karim Youssef",
      relation: "Son",
      phone: "+20 100 555 3434"
    },
    medications: [
      { id: "m-102", name: "Insulin", dosage: "10 units", times: ["07:30", "19:30"], status: "On Track", logs: [] },
      { id: "m-103", name: "Metformin", dosage: "500mg", times: ["09:00"], status: "On Track", logs: [] }
    ],
    reminders: [
      { id: "r-102", text: "Morning glucose reading", time: "07:00", type: "care" },
      { id: "r-103", text: "Take Insulin", time: "19:30", type: "medication" }
    ],
    vitals: [
      { id: "v-5", date: "2026-06-10", bp: "120/80", heartRate: 72, glucose: 130, weight: 68 },
      { id: "v-6", date: "2026-06-12", bp: "118/78", heartRate: 70, glucose: 125, weight: 68 },
      { id: "v-7", date: "2026-06-14", bp: "122/79", heartRate: 71, glucose: 128, weight: 67.8 },
      { id: "v-8", date: "2026-06-16", bp: "119/77", heartRate: 69, glucose: 120, weight: 67.5 }
    ],
    moodLogs: [
      { id: "mo-2", date: "2026-06-16", mood: "Great", score: 5, note: "Glucose stable, energy good." }
    ],
    appointments: [
      { id: "a-2", date: "2026-06-22", time: "09:30", doctor: "Dr. Sarah Nader", type: "Endocrinology Review", notes: "" }
    ],
    notes: [
      { id: "n-2", author: "Dr. Sarah Nader", date: "2026-06-15", text: "Glucose trending well. Continue current plan." }
    ],
    achievements: [
      { id: "ach-3", name: "Consistent Care", description: "Completed all check-ins this week", icon: "Award" }
    ],
    report: {
      weeklyTrend: "Stable",
      riskScore: 58,
      incidents: 0,
      completedTasks: 13,
      missedTasks: 1
    }
  }
];

export const initialNotifications = [
  { id: "notif-1", type: "alert", title: "Missed Medication", message: "Omar Hassan missed the 16:00 Pain Relief dose.", time: "2h ago", read: false },
  { id: "notif-2", type: "info", title: "Upcoming Visit", message: "Visit with Mona Youssef is scheduled for 2026-06-22.", time: "5h ago", read: false },
  { id: "notif-3", type: "success", title: "Care Plan Updated", message: "Care plan for Omar Hassan was updated.", time: "1d ago", read: true }
];

export function makeId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function computeRisk(age, condition) {
  const normalized = condition.toLowerCase();
  if (Number(age) >= 75 || normalized.includes("surgery")) return "High";
  if (Number(age) >= 60 || normalized.includes("diabetes")) return "Medium";
  return "Low";
}

export function riskClass(level) {
  return (level || "low").toLowerCase();
}

export function getAISuggestions(patient) {
  if (!patient) return [];
  const tips = [];
  if (patient.riskLevel === "High") tips.push("Prioritize daily nurse follow-up and pain trend documentation.");
  if (patient.adherence < 85) tips.push("Enable extra reminders 30 minutes before medicine times.");
  if (patient.condition && patient.condition.toLowerCase().includes("diabetes")) {
    tips.push("Add post-meal glucose reminders and weekly endocrinology review.");
  }
  if (!tips.length) tips.push("Keep the current plan. Metrics are stable this week.");
  return tips;
}

export function passwordStrength(password) {
  let score = 0;
  if (!password) return { score: 0, label: "Empty", color: "#94a3b8" };
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  const colors = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#10b981", "#059669"];
  return { score, label: labels[score], color: colors[score] };
}
