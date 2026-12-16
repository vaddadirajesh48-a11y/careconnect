"""CareConnect AI demo API starter.
Not a medical device. Replace the rule-based placeholder with a clinically validated,
human-supervised service before any real-world use. Never use this demo for emergencies.
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timezone
import os, re, uuid

app = Flask(__name__)
CORS(app, origins=os.getenv("CORS_ORIGINS", "http://localhost:5500").split(","))

EMERGENCY_PATTERNS = [
    r"chest pain", r"cannot breathe", r"can't breathe", r"severe difficulty breathing",
    r"face droop", r"slurred speech", r"one-sided weakness", r"unconscious",
    r"heavy bleeding", r"seizure"
]

def triage_demo(symptoms, severity, worsening):
    text = symptoms.lower()
    if any(re.search(p, text) for p in EMERGENCY_PATTERNS):
        return {"priority": "emergency", "label": "Emergency warning",
                "guidance": "Call local emergency services now. Do not wait for an online assessment."}
    if severity >= 5 or (worsening == "Yes" and severity >= 4):
        return {"priority": "urgent", "label": "Urgent review suggested",
                "guidance": "Seek prompt professional medical assessment today."}
    if severity >= 3 or worsening == "Yes":
        return {"priority": "moderate", "label": "Professional follow-up suggested",
                "guidance": "Arrange follow-up with a qualified healthcare professional."}
    return {"priority": "low", "label": "Routine guidance",
            "guidance": "Monitor symptoms and seek professional advice if concerned."}

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "mode": "demo", "timestamp": datetime.now(timezone.utc).isoformat()})

@app.post("/api/triage")
def triage():
    data = request.get_json(silent=True) or {}
    symptoms = str(data.get("symptoms", "")).strip()
    severity = data.get("severity")
    worsening = str(data.get("worsening", "No"))
    if len(symptoms) < 8 or len(symptoms) > 1500 or not isinstance(severity, int) or isinstance(severity, bool) or severity not in range(1, 6):
        return jsonify({"error": "Provide symptoms (8–1500 characters) and severity from 1 to 5."}), 400
    result = triage_demo(symptoms, severity, worsening)
    return jsonify({"assessment_id": str(uuid.uuid4()), "created_at": datetime.now(timezone.utc).isoformat(),
                    "result": result, "notice": "Rule-based demo only; not a diagnosis and not clinically validated."})

@app.post("/api/alerts")
def create_alert():
    data = request.get_json(silent=True) or {}
    if data.get("priority") not in ("emergency", "urgent"):
        return jsonify({"error": "Only emergency or urgent demo flags can create an alert."}), 400
    # Deliberately does not send SMS, email, push notifications, or contact emergency services.
    return jsonify({"alert_id": str(uuid.uuid4()), "status": "recorded_demo_only",
                    "message": "Alert recorded by demo API. No clinician or emergency service was contacted."}), 201

@app.errorhandler(404)
def not_found(_):
    return jsonify({"error": "Endpoint not found."}), 404

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False)
