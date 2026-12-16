# CareConnect AI — Intelligent Patient Triage Platform

A responsive, futuristic patient triage website prototype based on the project brief:
- Manual patient intake is replaced with a guided digital symptom form.
- Symptom descriptions are organized and checked for possible warning signs.
- Triage results provide general next-step guidance.
- High-priority flags create local demo alerts.
- A clinician dashboard displays assessment submissions.
- Appointment requests and health profile information are available.

## Run on Android (Acode)
1. Download and extract `CareConnectAI.zip` into a new folder.
2. Open the `CareConnectAI` folder in Acode.
3. Open `index.html` and choose Preview.
4. For login/register, open `login.html` first or select Create account.
5. Create a demo account and explore the workspace.

You can also open `index.html` directly in a browser. Google Fonts require an internet connection; the site falls back to system fonts.

## Included files
- `index.html` — main dashboard and all feature screens
- `style.css` — responsive dark teal/blue glass UI
- `script.js` — demo symptom workflow, local records, appointments, alerts, clinician dashboard
- `login.html` — sign in and registration interface
- `api.js` — optional API helper; `API_BASE` is empty by default
- `backend/app.py` — Flask API starter with demo triage and alert endpoints
- `backend/requirements.txt` — Python dependencies
- `.env.example` — environment configuration example

## Important clinical and security limitations
This is an educational prototype, not a medical device and not suitable for real patient care.
- The browser symptom checker is a simple keyword/severity rule demonstration, **not a real NLP or generative AI model**.
- No clinical validation, diagnostic accuracy, or treatment recommendation is claimed.
- Automated triage can miss emergencies or flag symptoms incorrectly. A qualified healthcare professional must make clinical decisions.
- For a possible emergency, call local emergency services immediately. In India, call 112. Do not wait for this website.
- Emergency alerts are saved only in browser storage. They are **not sent** to doctors, hospitals, ambulance services, SMS, email, or push notification providers.
- Appointment requests are demo records and are not confirmed bookings.
- Login and registration are browser-only demonstration flows. Do not enter real passwords or sensitive patient information.
- Data is stored in localStorage and can be accessed by anyone using the same browser profile. This is not appropriate for protected health information.
- The Flask API is a starter only. It does not have authentication, a database, encryption-at-rest, audit logging, rate limiting, or real notification integrations.
- Do not deploy for public or clinical use without security review, privacy/legal review, clinical governance, validation, consent, access control, and appropriate health-data compliance.

## Run the optional Flask API locally
From the `backend` directory:
```bash
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
python app.py
```
The API health check is `http://127.0.0.1:5000/api/health`.
To connect a locally hosted frontend, set `API_BASE` in `api.js` to your backend URL. The current frontend intentionally uses local demo data unless further integration is implemented.

## Suggested next development phase
1. Add a real NLP/LLM service with explicit clinical safety boundaries and human review.
2. Use a secure database and role-based authentication.
3. Implement clinician notification via verified channels, delivery tracking and escalation policies.
4. Add clinical validation, monitoring, audit logs and privacy/security controls.
5. Test with synthetic data only until approvals and compliance requirements are satisfied.
