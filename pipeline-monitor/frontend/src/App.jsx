// App.jsx — HydroAlert Dashboard

import { useEffect }           from "react";
import { useSensorData }       from "./hooks/useSensorData";
import { SensorCard }          from "./components/SensorCard";
import { ConditionBadge }      from "./components/ConditionBadge";
import { AlertsPanel }         from "./components/AlertsPanel";
import { MapPlaceholder }      from "./components/MapPlaceholder";
import { LeakageNotification } from "./components/LeakageNotification";
import "./App.css";

export default function App() {
  const { data, alerts, status, lastUpdated } = useSensorData();

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="app">
      <LeakageNotification condition={data?.condition} />

      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-left">
          <div className="logo-wrap">💧</div>
          <div>
            <h1>HydroAlert</h1>
            <p>Real-time Pipeline Monitoring · Mangaluru</p>
          </div>
        </div>
        <div className="header-right">
          <div className={`live-pill ${status}`}>
            <div className={`status-dot ${status}`} />
            <span className="status-label">
              {status === "live"       && "Live"}
              {status === "connecting" && "Connecting…"}
              {status === "error"      && "Disconnected"}
            </span>
            {lastUpdated && (
              <span className="last-updated">
                · {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="dashboard">

        {/* ── Condition Banner ── */}
        <section className="section-condition">
          <ConditionBadge condition={data?.condition} />
        </section>

        {/* ── Sensor Cards ── */}
        <section className="section-sensors">
          <SensorCard
            label="Flow Rate"
            value={data?.flow_rate ?? 0}
            unit="L/min"
            icon="💧"
            thresholdLow={2}
            thresholdHigh={30}
            minVal={0}
            maxVal={30}
          />
          <SensorCard
            label="Turbidity"
            value={data?.turbidity ?? 0}
            unit="NTU"
            icon="🌊"
            thresholdHigh={2000}
            minVal={0}
            maxVal={4095}
          />
          <SensorCard
            label="Pipe Distance"
            value={data?.distance ?? 0}
            unit="cm"
            icon="📏"
            thresholdLow={3}
            thresholdHigh={100}
            minVal={0}
            maxVal={100}
          />
        </section>

        {/* ── Map + Alerts ── */}
        <section className="section-bottom">
          <MapPlaceholder
            gpsLat={data?.gps_lat}
            gpsLng={data?.gps_lng}
          />
          <AlertsPanel alerts={alerts} />
        </section>

      </main>

      <footer className="app-footer">
        <span>HydroAlert v2.0</span>
        <span className="footer-dot" />
        <span>ESP32 + Decision Tree ML</span>
        <span className="footer-dot" />
        <span>Mangaluru, Karnataka</span>
        <span className="footer-dot" />
        <span>Auto-refresh 2.5s</span>
      </footer>
    </div>
  );
}
