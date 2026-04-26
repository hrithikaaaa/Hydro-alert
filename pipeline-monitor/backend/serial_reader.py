"""
serial_reader.py
Reads ESP32 serial data, runs ML model, POSTs to Flask.
3 conditions: Normal / Leakage / Contamination
"""

import serial
import time
import requests
import pickle
import numpy as np

# ─── CONFIG ──────────────────────────────────────────────────────
SERIAL_PORT   = "COM7"
BAUD_RATE     = 115200
BACKEND_URL   = "http://localhost:5000/api/sensor"
READ_INTERVAL = 2
MODEL_PATH    = "model.pkl"


# ─── LOAD MODEL ──────────────────────────────────────────────────
def load_model(path):
    try:
        with open(path, "rb") as f:
            return pickle.load(f)
    except FileNotFoundError:
        print(f"⚠️  Model file '{path}' not found. Using rule-based fallback.")
        return None


def predict_condition(model, flow, turbidity, distance):
    """
    Returns "Normal", "Leakage", or "Contamination".

    ML model label mapping:
        0 → Normal
        1 → Leakage
        2 → Contamination

    Rule-based fallback (adjust thresholds to match your sensor values):
        Leakage       → low flow OR distance too small
        Contamination → high turbidity (dirty water) with normal flow
        Normal        → everything within range
    """
    if model:
        features = np.array([[flow, turbidity, distance]])
        label = str(model.predict(features)[0])
        if label in ["1", "Leakage"]:
            return "Leakage"
        elif label in ["2", "Contamination"]:
            return "Contamination"
        else:
            return "Normal"
    else:
        # ── Rule-based fallback ──────────────────────────────
        # Leakage: abnormal flow or distance
        if flow < 0.5 or distance > 20.0:
            return "Leakage"
        # Contamination: high turbidity ADC (dirty/contaminated water)
        # High ADC = low voltage = turbid water (adjust threshold for your sensor)
        if turbidity > 2500:
            return "Contamination"
        return "Normal"


# ─── PARSE SERIAL LINE ───────────────────────────────────────────
def parse_line(line: str):
    """Parses plain CSV: 'flow,turbidity,distance' e.g. '0.00,1520,4.23'"""
    try:
        parts = line.strip().split(",")
        if len(parts) != 3:
            raise ValueError(f"Expected 3 values, got {len(parts)}")
        return {
            "flow_rate": float(parts[0]),
            "turbidity": float(parts[1]),
            "distance":  float(parts[2]),
        }
    except Exception as e:
        print(f"  Parse error: {e} | raw: '{line}'")
        return None


# ─── SEND TO BACKEND ─────────────────────────────────────────────
def send_to_backend(payload: dict):
    try:
        r = requests.post(BACKEND_URL, json=payload, timeout=3)
        print(f"  → Backend: {r.status_code} | {payload['condition']}")
    except requests.ConnectionError:
        print("  ✗ Cannot reach backend. Is Flask running?")


# ─── MAIN LOOP ───────────────────────────────────────────────────
def main():
    model = load_model(MODEL_PATH)
    print(f"📡 Opening serial port {SERIAL_PORT} at {BAUD_RATE} baud...")
    try:
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=2)
        time.sleep(2)
        print("✅ Serial connected. Reading sensor data...\n")
    except serial.SerialException as e:
        print(f"✗ Serial error: {e}")
        return

    while True:
        try:
            raw = ser.readline().decode("utf-8", errors="ignore")
            if not raw.strip():
                continue
            print(f"RAW: {raw.strip()}")
            data = parse_line(raw)
            if data:
                data["condition"] = predict_condition(
                    model, data["flow_rate"], data["turbidity"], data["distance"]
                )
                send_to_backend(data)
            time.sleep(READ_INTERVAL)
        except KeyboardInterrupt:
            print("\n👋 Stopping.")
            ser.close()
            break
        except Exception as e:
            print(f"  Loop error: {e}")
            time.sleep(2)

if __name__ == "__main__":
    main()
