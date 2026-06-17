# Home Care Command Center

A demo-ready static frontend MVP for post-discharge patient monitoring. It includes patient intake, rule-based care plan generation, medication tracking, visit scheduling, smart alerts, dashboard analytics, a patient medicine dashboard, and a family follow-up dashboard.

## Project Structure

```text
/frontend  React + Vite command-center UI
```

## Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on the URL printed by Vite, usually:

```text
http://localhost:5173
```

All demo data is stored in the frontend state, so no backend server is required. Use the `Reset demo` button in the UI to restore the static demo data.

## Demo Flow

1. Open the dashboard and review patient counts, adherence, and active alerts.
2. Go to Patients and add a new patient.
3. The system opens the Generated Care Plan view automatically.
4. Mark a medication as Missed.
5. Open Alerts or Dashboard to see the critical alert and updated adherence percentage.
6. Open Patient Portal to see the patient's medicines and instructions.
7. Open Family Portal to see the patient's recovery status, adherence, visits, and alerts.

## Static Data

The app starts with three demo patients:

- Post-surgery patient
- Diabetic patient
- Elderly patient

Medication and visit changes update React state locally for demo purposes.
