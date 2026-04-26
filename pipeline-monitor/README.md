# PipelineIQ — Real-Time IoT Pipeline Monitor

```
ESP32 Sensors → serial_reader.py → Flask API → React Dashboard
```

## Project Structure

```
pipeline-monitor/
├── backend/
│   ├── app.py              ← Flask REST API
│   ├── serial_reader.py    ← Reads ESP32, runs ML, POSTs to Flask
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx             ← Main dashboard layout
│   │   ├── App.css             ← All styles
│   │   ├── main.jsx            ← React entry point
│   │   ├── hooks/
│   │   │   └── useSensorData.js    ← Polls /api/sensor every 2.5s
│   │   └── components/
│   │       ├── SensorCard.jsx      ← Individual metric card
│   │       ├── ConditionBadge.jsx  ← Normal/Leakage indicator
│   │       ├── AlertsPanel.jsx     ← Alert log + GSM placeholder
│   │       └── MapPlaceholder.jsx  ← GPS map (future)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── esp32/
    └── pipeline_sensor.ino  ← Arduino sketch for ESP32
```

---

## Quick Start

### 1. Flash ESP32
Open `esp32/pipeline_sensor.ino` in Arduino IDE, install board support for ESP32,
then flash. Open Serial Monitor to verify output looks like:
```
FLOW:12.50,TURB:3.20,DIST:45.00
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Terminal A: Start Flask
python app.py

# Terminal B: Start serial reader (after ESP32 is connected)
# Edit SERIAL_PORT in serial_reader.py first
python serial_reader.py
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

---

## Data Flow

```
ESP32
  └─ Serial (USB) → serial_reader.py
                        ├─ parse FLOW/TURB/DIST
                        ├─ ML model → "Normal" / "Leakage"
                        └─ POST /api/sensor (JSON)
                                  ↓
                            Flask app.py
                              stores in memory
                                  ↓
                            React (every 2.5s)
                              GET /api/sensor
                              GET /api/alerts
                              → renders dashboard
```

## API Reference

| Method | Endpoint       | Description                          |
|--------|----------------|--------------------------------------|
| POST   | /api/sensor    | serial_reader.py pushes readings     |
| GET    | /api/sensor    | React fetches latest snapshot        |
| GET    | /api/alerts    | React fetches alert log              |
| GET    | /api/health    | Health check                         |

### POST /api/sensor payload
```json
{
  "flow_rate":  12.5,
  "turbidity":  3.2,
  "distance":   45.0,
  "condition":  "Normal",
  "gps_lat":    null,
  "gps_lng":    null
}
```

---

## Future Integrations

### GPS (NEO-6M module)
1. Connect GPS module to ESP32 (RX/TX)
2. Parse NMEA sentences in Arduino sketch
3. Add `gps_lat` / `gps_lng` to serial output
4. `serial_reader.py` already forwards these fields
5. Replace `MapPlaceholder.jsx` with `react-leaflet`:
   ```bash
   npm install react-leaflet leaflet
   ```

### GSM Alerts (SIM800L module)
1. Connect SIM800L to ESP32 or Raspberry Pi
2. In `serial_reader.py`, add SMS sending when condition == "Leakage":
   ```python
   import serial
   gsm = serial.Serial('/dev/ttyS0', 9600)
   gsm.write(b'AT+CMGS="+91XXXXXXXXXX"\r')
   gsm.write(b'Leakage detected!\x1a')
   ```
3. The alerts panel already shows GSM status

### Database (for history)
Replace the in-memory list in `app.py` with SQLite:
```python
import sqlite3
# INSERT sensor readings → query for history charts
```
