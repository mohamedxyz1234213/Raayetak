import { useMemo, useState } from "react";
import {
  Activity,
  AlarmClock,
  Award,
  Bot,
  CalendarDays,
  CheckCircle2,
  Download,
  Edit3,
  Frown,
  HeartPulse,
  LogOut,
  Meh,
  MessageCircle,
  Pill,
  Plus,
  Send,
  ShieldCheck,
  Smile,
  TrendingUp,
  User
} from "lucide-react";
import { getAISuggestions, makeId, riskClass } from "./data.js";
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
  if (name === "Flame") return "🔥";
  if (name === "Droplet") return "💧";
  return "🏅";
}

const moodOptions = [
  { key: "Great", icon: <Smile size={20} />, score: 5, color: "#10b981" },
  { key: "Good", icon: <Smile size={20} />, score: 4, color: "#22c55e" },
  { key: "Okay", icon: <Meh size={20} />, score: 3, color: "#f59e0b" },
  { key: "Low", icon: <Frown size={20} />, score: 2, color: "#f97316" },
  { key: "Bad", icon: <Frown size={20} />, score: 1, color: "#ef4444" }
];

export default function PatientDashboard({
  session,
  patient,
  setPatients,
  markMedicationStatus,
  notifications,
  setNotifications,
  onLogout,
  onToggleTheme,
  theme
}) {
  const [view, setView] = useState("overview");
  const [vitalsDraft, setVitalsDraft] = useState({
    date: new Date().toISOString().slice(0, 10),
    bp: "",
    heartRate: "",
    glucose: "",
    weight: ""
  });
  const [moodSelection, setMoodSelection] = useState(null);
  const [moodNote, setMoodNote] = useState("");
  const [messageDraft, setMessageDraft] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});

  const views = [
    { id: "overview", label: "Overview", icon: User },
    { id: "medications", label: "Medication", icon: Pill },
    { id: "vitals", label: "Vitals", icon: HeartPulse },
    { id: "wellness", label: "Wellness", icon: Smile },
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "messages", label: "Care Team", icon: MessageCircle },
    { id: "report", label: "My Report", icon: TrendingUp }
  ];

  const adherence = patient?.adherence ?? 0;

  const allMedicationsTaken = useMemo(() => {
    if (!patient) return false;
    return patient.medications.every((m) => m.status === "Taken");
  }, [patient]);

  function addVitals(event) {
    event.preventDefault();
    if (!patient) return;
    if (!vitalsDraft.date || !vitalsDraft.bp) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== patient.id) return p;
        return {
          ...p,
          vitals: [
            ...(p.vitals || []),
            {
              id: makeId("v"),
              date: vitalsDraft.date,
              bp: vitalsDraft.bp,
              heartRate: Number(vitalsDraft.heartRate) || 0,
              glucose: Number(vitalsDraft.glucose) || 0,
              weight: Number(vitalsDraft.weight) || 0
            }
          ]
        };
      })
    );
    setVitalsDraft({
      date: new Date().toISOString().slice(0, 10),
      bp: "",
      heartRate: "",
      glucose: "",
      weight: ""
    });
  }

  function logMood() {
    if (!moodSelection || !patient) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== patient.id) return p;
        return {
          ...p,
          moodLogs: [
            {
              id: makeId("mo"),
              date: new Date().toISOString().slice(0, 10),
              mood: moodSelection.key,
              score: moodSelection.score,
              note: moodNote.trim()
            },
            ...(p.moodLogs || [])
          ]
        };
      })
    );
    setMoodSelection(null);
    setMoodNote("");
  }

  function postMessage() {
    if (!messageDraft.trim() || !patient) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== patient.id) return p;
        return {
          ...p,
          notes: [
            ...(p.notes || []),
            {
              id: makeId("n"),
              author: p.name,
              date: new Date().toISOString().slice(0, 10),
              text: messageDraft.trim()
            }
          ]
        };
      })
    );
    setMessageDraft("");
  }

  function startEditProfile() {
    if (!patient) return;
    setProfileDraft({
      name: patient.name,
      age: patient.age,
      condition: patient.condition,
      phone: patient.phone,
      emergencyName: patient.emergencyContact?.name || "",
      emergencyRelation: patient.emergencyContact?.relation || "",
      emergencyPhone: patient.emergencyContact?.phone || ""
    });
    setEditingProfile(true);
  }

  function saveProfile() {
    if (!patient) return;
    setPatients((current) =>
      current.map((p) => {
        if (p.id !== patient.id) return p;
        return {
          ...p,
          name: profileDraft.name,
          age: Number(profileDraft.age) || p.age,
          condition: profileDraft.condition,
          phone: profileDraft.phone,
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

  function exportReport(format) {
    if (!patient) return;
    if (format === "json") {
      downloadFile(
        `${patient.name.replace(/\s+/g, "_")}_report.json`,
        JSON.stringify(patient, null, 2),
        "application/json"
      );
    } else {
      const rows = [
        ["Field", "Value"],
        ["Name", patient.name],
        ["Condition", patient.condition],
        ["Adherence", `${patient.adherence}%`],
        ["Risk Score", patient.report?.riskScore ?? ""]
      ];
      const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
      downloadFile(
        `${patient.name.replace(/\s+/g, "_")}_report.csv`,
        csv,
        "text/csv"
      );
    }
  }

  if (!patient) {
    return null;
  }

  return (
    <main className="dashboard-page">
      <div className="ambient-shape shape-three" aria-hidden="true" />
      <div className="app-shell">
        <header className="top-nav app-surface fade-in-up">
          <div className="brand-line">
            <div className="brand-icon">
              <User size={18} />
            </div>
            <div>
              <p className="label">Patient Dashboard</p>
              <h2>Patient Care Center</h2>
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
            <button
              className="secondary-button"
              type="button"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-grid slide-right">
          <aside className="side-panel app-surface">
            <div className="menu-list">
              {views.map((v, index) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    className={view === v.id ? "menu-item active" : "menu-item"}
                    type="button"
                    style={{ animationDelay: `${index * 80}ms` }}
                    onClick={() => setView(v.id)}
                  >
                    <Icon size={16} />
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="permission-panel">
              <p className="label">Patient Permissions</p>
              <ul>
                <li>View own dashboard and reminders</li>
                <li>View and mark medication schedule</li>
                <li>Record vitals and wellness check-ins</li>
                <li>Message the care team</li>
              </ul>
            </div>
          </aside>

          <div className="content-panel">
            {view === "overview" && (
              <div className="stagger-wrap">
                <section className="kpi-grid">
                  <KpiCard label="Adherence" value={`${adherence}%`} icon={ShieldCheck} tone="green" />
                  <KpiCard label="Risk Level" value={patient.riskLevel} icon={HeartPulse} tone="red" />
                  <KpiCard label="Next Visit" value={patient.nextVisit} icon={CalendarDays} tone="blue" />
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Welcome</p>
                      <h3>{patient.name}</h3>
                    </div>
                    <div className="row-actions">
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={startEditProfile}
                      >
                        <Edit3 size={14} />
                        Edit Profile
                      </button>
                    </div>
                  </div>
                  <div className="patient-hero">
                    <article>
                      <span>Condition</span>
                      <strong>{patient.condition}</strong>
                    </article>
                    <article>
                      <span>Hydration</span>
                      <strong>{patient.hydration}</strong>
                    </article>
                    <article>
                      <span>Sleep</span>
                      <strong>{patient.sleep}</strong>
                    </article>
                  </div>

                  {editingProfile ? (
                    <div className="edit-form scale-in">
                      <h4>Update Profile</h4>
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
                          Emergency Name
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
                      <h3>Who to Call</h3>
                    </div>
                    <HeartPulse size={18} />
                  </div>
                  <div className="patient-hero">
                    <article>
                      <span>Name</span>
                      <strong>{patient.emergencyContact?.name || "—"}</strong>
                    </article>
                    <article>
                      <span>Relation</span>
                      <strong>{patient.emergencyContact?.relation || "—"}</strong>
                    </article>
                    <article>
                      <span>Phone</span>
                      <strong>{patient.emergencyContact?.phone || "—"}</strong>
                    </article>
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">AI Suggestions</p>
                      <h3>Personal Care Guidance</h3>
                    </div>
                    <Bot size={18} />
                  </div>
                  <ul className="timeline">
                    {getAISuggestions(patient).map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Achievements</p>
                      <h3>My Badges</h3>
                    </div>
                    <Award size={18} />
                  </div>
                  <div className="achievement-grid">
                    {(patient.achievements || []).map((achievement) => (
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

            {view === "medications" && (
              <section className="panel-card app-surface scale-in">
                <div className="panel-header">
                  <div>
                    <p className="label">Medicine Reminder</p>
                    <h3>My Medication Times</h3>
                  </div>
                  <AlarmClock size={18} />
                </div>
                {allMedicationsTaken ? (
                  <div className="success-banner">
                    <CheckCircle2 size={14} />
                    Great job! All medications are taken.
                  </div>
                ) : null}
                <div className="rows">
                  {patient.medications.map((medication) => (
                    <article key={medication.id} className="row-card">
                      <div>
                        <strong>
                          {medication.name} - {medication.dosage}
                        </strong>
                        <span>{medication.times.join(" , ")}</span>
                      </div>
                      <div className="row-actions">
                        <span
                          className={
                            medication.status === "Taken"
                              ? "status-pill low"
                              : medication.status === "Missed"
                              ? "status-pill high"
                              : "status-pill medium"
                          }
                        >
                          {medication.status}
                        </span>
                        <button
                          className="icon-action success"
                          type="button"
                          onClick={() => markMedicationStatus(patient.id, medication.id, "Taken")}
                          title="Mark as taken"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                        <button
                          className="icon-action danger"
                          type="button"
                          onClick={() => markMedicationStatus(patient.id, medication.id, "Missed")}
                          title="Mark as missed"
                        >
                          ✕
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {view === "vitals" && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Vital Signs</p>
                      <h3>Record Today's Vitals</h3>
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
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Trends</p>
                      <h3>Vitals Over Time</h3>
                    </div>
                    <Activity size={18} />
                  </div>
                  <div className="chart-wrap">
                    <TrendChart
                      data={patient.vitals || []}
                      fields={[
                        { key: "heartRate", label: "Heart Rate", color: "#ef4444" },
                        { key: "glucose", label: "Glucose", color: "#f59e0b" },
                        { key: "weight", label: "Weight", color: "#2563eb" }
                      ]}
                    />
                  </div>
                </section>
              </div>
            )}

            {view === "wellness" && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Wellness Check-in</p>
                      <h3>How are you feeling today?</h3>
                    </div>
                    <Smile size={18} />
                  </div>
                  <div className="mood-grid">
                    {moodOptions.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        className={
                          moodSelection?.key === option.key
                            ? "mood-button active"
                            : "mood-button"
                        }
                        style={{ borderColor: option.color }}
                        onClick={() => setMoodSelection(option)}
                      >
                        <span style={{ color: option.color }}>{option.icon}</span>
                        <span>{option.key}</span>
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Add an optional note about your day..."
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    rows={3}
                  />
                  <button
                    className="primary-button"
                    type="button"
                    onClick={logMood}
                    disabled={!moodSelection}
                  >
                    <Send size={14} />
                    Submit Check-in
                  </button>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">History</p>
                      <h3>Wellness Log</h3>
                    </div>
                    <Activity size={18} />
                  </div>
                  <div className="rows">
                    {(patient.moodLogs || []).map((log) => (
                      <article key={log.id} className="row-card">
                        <div>
                          <strong>{log.mood} ({log.score}/5)</strong>
                          <span>{log.date}</span>
                          {log.note ? <small>{log.note}</small> : null}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {view === "appointments" && (
              <section className="panel-card app-surface scale-in">
                <div className="panel-header">
                  <div>
                    <p className="label">Schedule</p>
                    <h3>My Upcoming Visits</h3>
                  </div>
                  <CalendarDays size={18} />
                </div>
                <div className="rows">
                  {(patient.appointments || []).map((appt) => (
                    <article key={appt.id} className="row-card">
                      <div>
                        <strong>
                          {appt.type} - {appt.date} at {appt.time}
                        </strong>
                        <span>
                          {appt.doctor}
                          {appt.notes ? ` · ${appt.notes}` : ""}
                        </span>
                      </div>
                      <span className="status-pill low">Scheduled</span>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {view === "messages" && (
              <div className="stagger-wrap">
                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Care Team</p>
                      <h3>Send a Message</h3>
                    </div>
                    <MessageCircle size={18} />
                  </div>
                  <div className="notes-form">
                    <textarea
                      placeholder="Write a message to your care team..."
                      value={messageDraft}
                      onChange={(e) => setMessageDraft(e.target.value)}
                      rows={3}
                    />
                    <button
                      className="primary-button"
                      type="button"
                      onClick={postMessage}
                      disabled={!messageDraft.trim()}
                    >
                      <Send size={14} />
                      Send Message
                    </button>
                  </div>
                </section>

                <section className="panel-card app-surface">
                  <div className="panel-header">
                    <div>
                      <p className="label">Conversation</p>
                      <h3>Care Team Notes</h3>
                    </div>
                    <MessageCircle size={18} />
                  </div>
                  <div className="rows">
                    {(patient.notes || []).map((note) => (
                      <article
                        key={note.id}
                        className={
                          note.author === patient.name
                            ? "row-card note-card own"
                            : "row-card note-card"
                        }
                      >
                        <div>
                          <strong>{note.author}</strong>
                          <span>{note.date}</span>
                          <p>{note.text}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {view === "report" && (
              <section className="panel-card app-surface scale-in">
                <div className="panel-header">
                  <div>
                    <p className="label">My Full Report</p>
                    <h3>Health Report</h3>
                  </div>
                  <div className="row-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => exportReport("json")}
                    >
                      <Download size={14} />
                      JSON
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => exportReport("csv")}
                    >
                      <Download size={14} />
                      CSV
                    </button>
                  </div>
                </div>
                <div className="report-grid">
                  <article className="report-card">
                    <h4>{patient.name}</h4>
                    <p>Condition: {patient.condition}</p>
                    <p>Risk Score: {patient.report.riskScore}/100</p>
                    <p>Weekly Trend: {patient.report.weeklyTrend}</p>
                    <p>Hydration Avg: {patient.hydration}</p>
                    <p>Sleep Avg: {patient.sleep}</p>
                    <p>Completed Tasks: {patient.report.completedTasks}</p>
                    <p>Missed Tasks: {patient.report.missedTasks}</p>
                  </article>
                  <article className="report-card">
                    <h4>Achievements</h4>
                    {(patient.achievements || []).map((a) => (
                      <p key={a.id}>• {a.name} - {a.description}</p>
                    ))}
                  </article>
                </div>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
