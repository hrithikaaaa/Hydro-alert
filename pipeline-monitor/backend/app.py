"""
HydroAlert — Flask Backend
3 conditions: Normal / Leakage / Contamination
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import threading

app = Flask(__name__)
CORS(app)

latest_data = {
    "flow_rate":  0.0,
    "turbidity":  0.0,
    "distance":   0.0,
    "condition":  "Normal",   # "Normal" | "Leakage" | "Contamination"
    "timestamp":  None,
    "gps_lat":    None,
    "gps_lng":    None,
    "gsm_alert":  None,
}

alerts_log = []
data_lock  = threading.Lock()

ALERT_CONFIG = {
    "Leakage":       { "message": "⚠️ Pipeline leakage detected!",        "severity": "critical" },
    "Contamination": { "message": "☣️ Water contamination detected!",      "severity": "warning"  },
}

@app.route("/api/sensor", methods=["POST"])
def receive_sensor_data():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No JSON body"}), 400
    for field in ["flow_rate", "turbidity", "distance", "condition"]:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400

    with data_lock:
        latest_data["flow_rate"]  = float(data["flow_rate"])
        latest_data["turbidity"]  = float(data["turbidity"])
        latest_data["distance"]   = float(data["distance"])
        latest_data["condition"]  = data["condition"]
        latest_data["timestamp"]  = datetime.now().isoformat()
        latest_data["gps_lat"]    = data.get("gps_lat")
        latest_data["gps_lng"]    = data.get("gps_lng")

        condition = data["condition"]
        if condition in ALERT_CONFIG:
            alert = {
                "message":   ALERT_CONFIG[condition]["message"],
                "timestamp": latest_data["timestamp"],
                "severity":  ALERT_CONFIG[condition]["severity"],
                "condition": condition,
            }
            alerts_log.insert(0, alert)
            if len(alerts_log) > 50:
                alerts_log.pop()
            latest_data["gsm_alert"] = alert["message"]
        else:
            latest_data["gsm_alert"] = None

    return jsonify({"status": "ok"}), 200


@app.route("/api/sensor", methods=["GET"])
def get_sensor_data():
    with data_lock:
        return jsonify(latest_data), 200


@app.route("/api/alerts", methods=["GET"])
def get_alerts():
    return jsonify(alerts_log[:20]), 200


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "running", "time": datetime.now().isoformat()}), 200


if __name__ == "__main__":
    print("🚀 HydroAlert backend running on http://localhost:5000")
    app.run(debug=True, port=5000)
