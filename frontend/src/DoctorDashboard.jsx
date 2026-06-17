import { useMemo, useState } from "react";
import {
  Activity,
  AlarmClock,
  Award,
  Bell,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileBarChart2,
  FileText,
  Flame,
  HeartPulse,
  Mail,
  MessageCircle,
  Pill,
  Plus,
  Search,
  ShieldCheck,
  Smile,
  Stethoscope,
  Trash2,
  TrendingUp,
  User,
  Users,
  X
} from "lucide-react";
import { computeRisk, getAISuggestions, makeId, riskClass } from "./data.js";
import TrendChart from "./TrendChart.jsx";
import NotificationCenter from "./NotificationCenter.jsx";

function KpiCard({ label, value, icon: Icon, tone }) {
  return (
    <article className={`kpi-card ${tone} scale-in`}>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
      <Icon size={18} />
    </article>
  );
}

function exportJSON(patient) {
  const data = JSON.stringify(patient, null, 2);
  downloadFile(`${patient.name.replace(/\s+/g, "_")}_report.json`, data, "application/json");
}

function exportCSV(patient) {
  const rows = [
    ["Field", "Value"],
    ["Name", patient.name],
    ["Age", patient.age],
    ["Condition", patient.condition],
    ["Risk Level", patient.riskLevel],
    ["Adherence", `${patient.adherence}%`],
    ["Hydration", patient.hydration],
    ["Sleep", patient.sleep],
    ["Next Visit", patient.nextVisit],
    ["Risk Score", patient.report?.riskScore ?? ""],
    ["Completed Tasks", patient.report?.completedTasks ?? ""],
    ["Missed Tasks", patient.report?.missedTasks ?? ""]
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  downloadFile(`${patient.name.replace(/\s+/g, "_")}_report.csv`, csv, "text/csv");
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function badgeIcon(name) {
  if (name === "Flame") return <Flame size={18} />;
  if (name === "Droplet") return <HeartPulse size={18} />;
  return <Award size={18} />;
}

export default function DoctorDashboard({
  session,
  patients,
  setPatients,
  selectedPatient,
  selectedPatientId,
  setSelectedPatientId,
  newPatient,
  setNewPatient,
  addPatient,
  removePatient,
  medicationDraft,
  setMedicationDraft,
  addMedicationToPatient,
  markMedicationStatus,
  notifications,
  setNotifications,
  onLogout,
  onToggleTheme,
  theme
}) {
  const [doctorView, setDoctorView] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const [vitalsDraft, setVitalsDraft] = useState({
    date: "",
    bp: "",
    heartRate: "",
    glucose: "",
    weight: ""
  });
  const [appointmentDraft, setAppointmentDraft] = useState({
    date: "",
    time: "",
    doctor: session.user.name,
    type: "Follow-up",
    notes: ""
  });
  const [noteDraft, setNoteDraft] = useState("");

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});

  const views = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "registry", label: "Patients", icon: Users },
    { id: "patientDetail", label: "Patient Detail", icon: ClipboardList },
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "reports", label: "Reports", icon: FileBarChart2 }
  ];

  const totalPatients = patients.length;
  const highRisk = patients.filter((p) => p.riskLevel === "High").length;
  const avgAdherence = totalPatients
    ? Math.round(patients.reduce((sum, p) => sum + p.adherence, 0) / totalPatients)
    : 0;

  const filteredPatients = useMemo(() => {
    let list = [...patients];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.condition.toLowerCase().includes(term)
      );
    }
    if (riskFilter !== "all") {
      list = list.filter((p) => p.riskLevel === riskFilter);
    }
    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "risk") {
        const order = { High: 3, Medium: 2, Low: 1 };
        return order[b.riskLevel] - order[a.riskLevel];
      }
      if (sortBy === "adherence") return b.adherence - a.adherence;
      if (sortBy === "age") return b.age - a.age;
      return 0;
    });
    return list;
  }, [patients, searchTerm, riskFilter, sortBy]);

  function addVitals(event) {
    event.preventDefault();
    if (!selectedPatient) return;
    if (!vitalsDraft.date || !vitalsDraft.bp) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== selectedPatient.id) return p;
        const newVital = {
          id: makeId("v"),
          date: vitalsDraft.date,
          bp: vitalsDraft.bp,
          heartRate: Number(vitalsDraft.heartRate) || 0,
          glucose: Number(vitalsDraft.glucose) || 0,
          weight: Number(vitalsDraft.weight) || 0
        };
        return { ...p, vitals: [...(p.vitals || []), newVital] };
      })
    );
    setVitalsDraft({ date: "", bp: "", heartRate: "", glucose: "", weight: "" });
  }

  function addAppointment(event) {
    event.preventDefault();
    if (!appointmentDraft.date || !appointmentDraft.time) return;
    if (selectedPatient) {
      setPatients((current) =>
        current.map((p) => {
          if (p.id !== selectedPatient.id) return p;
          return {
            ...p,
            appointments: [
              ...(p.appointments || []),
              { id: makeId("a"), ...appointmentDraft }
            ]
          };
        })
      );
    } else {
      setPatients((current) => [
        ...current.map((p) => ({
          ...p,
          appointments: [
            ...(p.appointments || []),
            { id: makeId("a"), patientId: p.id, patientName: p.name, ...appointmentDraft }
          ]
        }))
      ]);
    }
    setAppointmentDraft({ date: "", time: "", doctor: session.user.name, type: "Follow-up", notes: "" });
  }

  function removeAppointment(patientId, appointmentId) {
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== patientId) return p;
        return { ...p, appointments: (p.appointments || []).filter((a) => a.id !== appointmentId) };
      })
    );
  }

  function addNote() {
    if (!noteDraft.trim() || !selectedPatient) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== selectedPatient.id) return p;
        return {
          ...p,
          notes: [
            ...(p.notes || []),
            {
              id: makeId("n"),
              author: session.user.name,
              date: new Date().toISOString().slice(0, 10),
              text: noteDraft.trim()
            }
          ]
        };
      })
    );
    setNoteDraft("");
  }

  function startEditProfile() {
    if (!selectedPatient) return;
    setProfileDraft({
      name: selectedPatient.name,
      age: selectedPatient.age,
      condition: selectedPatient.condition,
      phone: selectedPatient.phone,
      email: selectedPatient.email,
      emergencyName: selectedPatient.emergencyContact?.name || "",
      emergencyRelation: selectedPatient.emergencyContact?.relation || "",
      emergencyPhone: selectedPatient.emergencyContact?.phone || ""
    });
    setEditingProfile(true);
  }

  function saveProfile() {
    if (!selectedPatient) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== selectedPatient.id) return p;
        return {
          ...p,
          name: profileDraft.name,
          age: Number(profileDraft.age) || p.age,
          condition: profileDraft.condition,
          phone: profileDraft.phone,
          email: profileDraft.email,
          riskLevel: computeRisk(profileDraft.age, profileDraft.condition),
          emergencyContact: {
            name: profileDraft.emergencyName,
            relation: profileDraft.emergencyRelation,
            phone: profileDraft.emergencyPhone
          }
        };
      })
    );
    setEditingProfile(false);
  }

  function markAllRead() {
    setNotifications((current) => current.map((n) => ({ ...n, read: true })));
  }

  return (
    <main className="dashboard-page">
      <div className="ambient-shape shape-three" aria-hidden="true" />
      <div className="app-shell">
        <header className="top-nav app-surface fade-in-up">
          <div className="brand-line">
            <div className="brand-icon">
              <Stethoscope size={18} />
            </div>
            <div>
              <p className="label">Doctor Dashboard</p>
              <h2>Doctor Control Center</h2>
            </div>
          </div>

          <div className="top-actions">
            <button
              className="icon-action"
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            <NotificationCenter
              notifications={notifications}
              onMarkAllRead={markAllRead}
              onSelect={() => {}}
            />
            <div className="user-pill">
              <ShieldCheck size={14} />
              <span>{session.user.name}</span>
            </div>
            <button className="icon-action" type="button" onClick={onLogout} title="Logout">
              <Users size={16} />
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={onLogout}
              title="Logout"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-grid slide-right">
          <aside className="side-panel app-surface">
            <div className="menu-list">
              {views.map((view, index) => {
                const Icon = view.icon;
                return (
                  <button
                    key={view.id}
                    className={doctorView === view.id ? "menu-item active" : "menu-item"}
                    type="button"
                    style={{ animationDelay: `${index * 80}ms` }}
                    onClick={() => setDoctorView(view.id)}
                  >
                    <Icon size={16} />
                    <span>{view.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="permission-panel">
              <p className="label">Doctor Permissions</p>
              <ul>
                <li>Add and remove patients</li>
                <li>Open each patient profile</li>
                <li>Add medicines and reminder times</li>
                <li>View full reports and AI suggestions</li>
              </ul>
            </div>
          </aside>

          <div className="content-panel">
            {doctorView === "overview" && (
              <div className="stagger-wrap">
                <section className="kpi-grid">
                  <KpiCard label="Total Patients" value={totalPatients} icon={Users} tone="blue" />
                  <KpiCard label="High Risk" value={highRisk} icon={HeartPulse} tone="red" />
                  <KpiCard label="Avg Adherence" value={`${avgAdherence}%`} icon={ShieldCheck} tone="green" />
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">AI Suggestions</p>
                      <h3>Clinical Copilot Recommendations</h3>
                    </div>
                    <Bot size={18} />
                  </div>
                  <ul className="timeline">
                    {selectedPatient
                      ? getAISuggestions(selectedPatient).map((tip) => <li key={tip}>{tip}</li>)
                      : null}
                  </ul>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Population Trends</p>
                      <h3>Risk Distribution</h3>
                    </div>
                    <TrendingUp size={18} />
                  </div>
                  <div className="risk-distribution">
                    {["High", "Medium", "Low"].map((level) => {
                      const count = patients.filter((p) => p.riskLevel === level).length;
                      const pct = totalPatients ? Math.round((count / totalPatients) * 100) : 0;
                      return (
                        <div key={level} className="risk-row">
                          <span className={`status-pill ${riskClass(level)}`}>{level}</span>
                          <div className="risk-bar">
                            <div
                              className={`risk-fill ${riskClass(level)}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <strong>{count}</strong>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {doctorView === "registry" && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Add Patient</p>
                      <h3>Patient Intake</h3>
                    </div>
                    <Plus size={18} />
                  </div>
                  <form className="patient-form" onSubmit={addPatient}>
                    <label>
                      Full Name
                      <input
                        type="text"
                        value={newPatient.name}
                        onChange={(event) => setNewPatient((curr) => ({ ...curr, name: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Age
                      <input
                        type="number"
                        min="1"
                        value={newPatient.age}
                        onChange={(event) => setNewPatient((curr) => ({ ...curr, age: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Condition
                      <input
                        type="text"
                        value={newPatient.condition}
                        onChange={(event) => setNewPatient((curr) => ({ ...curr, condition: event.target.value }))}
                        required
                      />
                    </label>
                    <button className="primary-button" type="submit">
                      <Plus size={14} />
                      Add Patient
                    </button>
                  </form>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Doctor Control</p>
                      <h3>All Patients</h3>
                    </div>
                    <Users size={18} />
                  </div>

                  <div className="toolbar">
                    <div className="search-bar">
                      <Search size={14} />
                      <input
                        type="search"
                        placeholder="Search by name or condition..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                      />
                    </div>
                    <div className="filter-group">
                      <label>
                        Risk
                        <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
                          <option value="all">All</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </label>
                      <label>
                        Sort
                        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                          <option value="name">Name</option>
                          <option value="risk">Risk</option>
                          <option value="adherence">Adherence</option>
                          <option value="age">Age</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="rows">
                    {filteredPatients.length === 0 ? (
                      <p className="empty-text">No patients match your filters.</p>
                    ) : (
                      filteredPatients.map((patient) => (
                        <article
                          key={patient.id}
                          className={selectedPatientId === patient.id ? "row-card selected" : "row-card"}
                          onClick={() => {
                            setSelectedPatientId(patient.id);
                            setDoctorView("patientDetail");
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelectedPatientId(patient.id);
                              setDoctorView("patientDetail");
                            }
                          }}
                        >
                          <div>
                            <strong>{patient.name}</strong>
                            <span>
                              {patient.condition} · Age {patient.age} · Next visit {patient.nextVisit}
                            </span>
                          </div>
                          <div className="row-actions">
                            <span className="status-pill low">{patient.adherence}%</span>
                            <span className={`status-pill ${riskClass(patient.riskLevel)}`}>
                              {patient.riskLevel}
                            </span>
                            <button
                              className="icon-action danger"
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                removePatient(patient.id);
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </section>
              </div>
            )}

            {doctorView === "patientDetail" && selectedPatient && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Selected Patient</p>
                      <h3>{selectedPatient.name}</h3>
                    </div>
                    <div className="row-actions">
                      <button className="secondary-button" type="button" onClick={startEditProfile}>
                        <Edit3 size={14} />
                        Edit Profile
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => exportJSON(selectedPatient)}
                      >
                        <Download size={14} />
                        JSON
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => exportCSV(selectedPatient)}
                      >
                        <Download size={14} />
                        CSV
                      </button>
                    </div>
                  </div>

                  <div className="patient-hero">
                    <article>
                      <span>Risk Level</span>
                      <strong className={`text-${riskClass(selectedPatient.riskLevel)}`}>
                        {selectedPatient.riskLevel}
                      </strong>
                    </article>
                    <article>
                      <span>Adherence</span>
                      <strong>{selectedPatient.adherence}%</strong>
                    </article>
                    <article>
                      <span>Condition</span>
                      <strong>{selectedPatient.condition}</strong>
                    </article>
                  </div>

                  {editingProfile ? (
                    <div className="edit-form scale-in">
                      <h4>Edit Patient Profile</h4>
                      <div className="form-grid">
                        <label>
                          Name
                          <input
                            value={profileDraft.name}
                            onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                          />
                        </label>
                        <label>
                          Age
                          <input
                            type="number"
                            value={profileDraft.age}
                            onChange={(e) => setProfileDraft({ ...profileDraft, age: e.target.value })}
                          />
                        </label>
                        <label>
                          Condition
                          <input
                            value={profileDraft.condition}
                            onChange={(e) => setProfileDraft({ ...profileDraft, condition: e.target.value })}
                          />
                        </label>
                        <label>
                          Phone
                          <input
                            value={profileDraft.phone}
                            onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                          />
                        </label>
                        <label>
                          Email
                          <input
                            type="email"
                            value={profileDraft.email}
                            onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                          />
                        </label>
                        <label>
                          Emergency Contact Name
                          <input
                            value={profileDraft.emergencyName}
                            onChange={(e) =>
                              setProfileDraft({ ...profileDraft, emergencyName: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Relation
                          <input
                            value={profileDraft.emergencyRelation}
                            onChange={(e) =>
                              setProfileDraft({ ...profileDraft, emergencyRelation: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Emergency Phone
                          <input
                            value={profileDraft.emergencyPhone}
                            onChange={(e) =>
                              setProfileDraft({ ...profileDraft, emergencyPhone: e.target.value })
                            }
                          />
                        </label>
                      </div>
                      <div className="row-actions">
                        <button className="primary-button" type="button" onClick={saveProfile}>
                          <CheckCircle2 size={14} />
                          Save
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => setEditingProfile(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : null}
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Emergency Contact</p>
                      <h3>Emergency Information</h3>
                    </div>
                    <Mail size={18} />
                  </div>
                  <div className="patient-hero">
                    <article>
                      <span>Contact</span>
                      <strong>{selectedPatient.emergencyContact?.name || "—"}</strong>
                    </article>
                    <article>
                      <span>Relation</span>
                      <strong>{selectedPatient.emergencyContact?.relation || "—"}</strong>
                    </article>
                    <article>
                      <span>Phone</span>
                      <strong>{selectedPatient.emergencyContact?.phone || "—"}</strong>
                    </article>
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Medication Management</p>
                      <h3>Medications & Status</h3>
                    </div>
                    <Pill size={18} />
                  </div>
                  <form className="patient-form" onSubmit={addMedicationToPatient}>
                    <label>
                      Medicine Name
                      <input
                        type="text"
                        value={medicationDraft.name}
                        onChange={(event) => setMedicationDraft((curr) => ({ ...curr, name: event.target.value }))}
                        placeholder="e.g. Vitamin D"
                        required
                      />
                    </label>
                    <label>
                      Dosage
                      <input
                        type="text"
                        value={medicationDraft.dosage}
                        onChange={(event) => setMedicationDraft((curr) => ({ ...curr, dosage: event.target.value }))}
                        placeholder="e.g. 2000 IU"
                        required
                      />
                    </label>
                    <label>
                      Times (comma separated)
                      <input
                        type="text"
                        value={medicationDraft.times}
                        onChange={(event) => setMedicationDraft((curr) => ({ ...curr, times: event.target.value }))}
                        placeholder="08:00, 21:00"
                        required
                      />
                    </label>
                    <button className="primary-button" type="submit">
                      <AlarmClock size={14} />
                      Add Medication Schedule
                    </button>
                  </form>

                  <div className="rows">
                    {selectedPatient.medications.map((medication) => (
                      <article key={medication.id} className="row-card">
                        <div>
                          <strong>
                            {medication.name} - {medication.dosage}
                          </strong>
                          <span>{medication.times.join(" , ")}</span>
                        </div>
                        <div className="row-actions">
                          <span className="status-pill low">{medication.status}</span>
                          <button
                            className="icon-action success"
                            type="button"
                            onClick={() => markMedicationStatus(selectedPatient.id, medication.id, "Taken")}
                            title="Mark as taken"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            className="icon-action danger"
                            type="button"
                            onClick={() => markMedicationStatus(selectedPatient.id, medication.id, "Missed")}
                            title="Mark as missed"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Vital Signs Tracking</p>
                      <h3>Add Vitals</h3>
                    </div>
                    <HeartPulse size={18} />
                  </div>
                  <form className="form-grid" onSubmit={addVitals}>
                    <label>
                      Date
                      <input
                        type="date"
                        value={vitalsDraft.date}
                        onChange={(e) => setVitalsDraft({ ...vitalsDraft, date: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Blood Pressure
                      <input
                        placeholder="120/80"
                        value={vitalsDraft.bp}
                        onChange={(e) => setVitalsDraft({ ...vitalsDraft, bp: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Heart Rate (bpm)
                      <input
                        type="number"
                        value={vitalsDraft.heartRate}
                        onChange={(e) => setVitalsDraft({ ...vitalsDraft, heartRate: e.target.value })}
                      />
                    </label>
                    <label>
                      Glucose (mg/dL)
                      <input
                        type="number"
                        value={vitalsDraft.glucose}
                        onChange={(e) => setVitalsDraft({ ...vitalsDraft, glucose: e.target.value })}
                      />
                    </label>
                    <label>
                      Weight (kg)
                      <input
                        type="number"
                        step="0.1"
                        value={vitalsDraft.weight}
                        onChange={(e) => setVitalsDraft({ ...vitalsDraft, weight: e.target.value })}
                      />
                    </label>
                    <div className="form-grid-action">
                      <button className="primary-button" type="submit">
                        <Plus size={14} />
                        Record Vitals
                      </button>
                    </div>
                  </form>

                  <div className="chart-wrap">
                    <TrendChart
                      data={selectedPatient.vitals || []}
                      fields={[
                        { key: "heartRate", label: "Heart Rate", color: "#ef4444" },
                        { key: "glucose", label: "Glucose", color: "#f59e0b" }
                      ]}
                    />
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Care Team Notes</p>
                      <h3>Internal Notes & Messaging</h3>
                    </div>
                    <MessageCircle size={18} />
                  </div>
                  <div className="notes-form">
                    <textarea
                      placeholder="Add a care team note..."
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      rows={3}
                    />
                    <button
                      className="primary-button"
                      type="button"
                      onClick={addNote}
                      disabled={!noteDraft.trim()}
                    >
                      <Plus size={14} />
                      Post Note
                    </button>
                  </div>
                  <div className="rows">
                    {(selectedPatient.notes || []).map((note) => (
                      <article key={note.id} className="row-card note-card">
                        <div>
                          <strong>{note.author}</strong>
                          <span>{note.date}</span>
                          <p>{note.text}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Reminder Timeline</p>
                      <h3>Medicine and Care Reminders</h3>
                    </div>
                    <CalendarDays size={18} />
                  </div>

                  <ul className="timeline">
                    {selectedPatient.reminders.map((reminder) => (
                      <li key={reminder.id}>
                        {reminder.time} - {reminder.text}
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Patient Achievements</p>
                      <h3>Badges Earned</h3>
                    </div>
                    <Award size={18} />
                  </div>
                  <div className="achievement-grid">
                    {(selectedPatient.achievements || []).map((achievement) => (
                      <article key={achievement.id} className="achievement-card">
                        <div className="achievement-icon">{badgeIcon(achievement.icon)}</div>
                        <div>
                          <strong>{achievement.name}</strong>
                          <span>{achievement.description}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {doctorView === "appointments" && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Schedule</p>
                      <h3>New Appointment</h3>
                    </div>
                    <CalendarDays size={18} />
                  </div>
                  <form className="form-grid" onSubmit={addAppointment}>
                    <label>
                      Date
                      <input
                        type="date"
                        value={appointmentDraft.date}
                        onChange={(e) => setAppointmentDraft({ ...appointmentDraft, date: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Time
                      <input
                        type="time"
                        value={appointmentDraft.time}
                        onChange={(e) => setAppointmentDraft({ ...appointmentDraft, time: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      Type
                      <select
                        value={appointmentDraft.type}
                        onChange={(e) => setAppointmentDraft({ ...appointmentDraft, type: e.target.value })}
                      >
                        <option>Follow-up</option>
                        <option>Consultation</option>
                        <option>Lab Work</option>
                        <option>Endocrinology Review</option>
                        <option>Wound Check</option>
                      </select>
                    </label>
                    <label>
                      Notes
                      <input
                        value={appointmentDraft.notes}
                        onChange={(e) => setAppointmentDraft({ ...appointmentDraft, notes: e.target.value })}
                        placeholder="Optional notes"
                      />
                    </label>
                    <div className="form-grid-action">
                      <button className="primary-button" type="submit">
                        <Plus size={14} />
                        Schedule
                      </button>
                    </div>
                  </form>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Upcoming</p>
                      <h3>All Appointments</h3>
                    </div>
                    <CalendarDays size={18} />
                  </div>
                  <div className="rows">
                    {patients.flatMap((p) =>
                      (p.appointments || []).map((a) => ({ ...a, patientName: p.name, patientId: p.id }))
                    )
                      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
                      .map((appt) => (
                        <article key={appt.id} className="row-card">
                          <div>
                            <strong>{appt.patientName} - {appt.type}</strong>
                            <span>
                              {appt.date} at {appt.time} · {appt.doctor}
                              {appt.notes ? ` · ${appt.notes}` : ""}
                            </span>
                          </div>
                          <button
                            className="icon-action danger"
                            type="button"
                            onClick={() => removeAppointment(appt.patientId, appt.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </article>
                      ))}
                  </div>
                </section>
              </div>
            )}

            {doctorView === "reports" && (
              <section className="panel-card app-surface scale-in">
                <div className="panel-header">
                  <div>
                    <p className="label">Full Report</p>
                    <h3>Population Performance Report</h3>
                  </div>
                  <FileBarChart2 size={18} />
                </div>

                <div className="report-grid">
                  {patients.map((patient) => (
                    <article key={patient.id} className="report-card">
                      <div className="row-actions" style={{ justifyContent: "space-between" }}>
                        <h4>{patient.name}</h4>
                        <div className="row-actions">
                          <button
                            className="icon-action"
                            type="button"
                            onClick={() => exportJSON(patient)}
                            title="Export JSON"
                          >
                            <FileText size={14} />
                          </button>
                          <button
                            className="icon-action"
                            type="button"
                            onClick={() => exportCSV(patient)}
                            title="Export CSV"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>
                      <p>Trend: {patient.report.weeklyTrend}</p>
                      <p>Risk Score: {patient.report.riskScore}/100</p>
                      <p>Adherence: {patient.adherence}%</p>
                      <p>Completed Tasks: {patient.report.completedTasks}</p>
                      <p>Missed Tasks: {patient.report.missedTasks}</p>
                      <p>Incidents: {patient.report.incidents}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
