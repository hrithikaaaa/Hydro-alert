// components/SensorCard.jsx
import { useEffect, useState } from "react";

export function SensorCard({ label, value, unit, icon, thresholdHigh, thresholdLow, minVal = 0, maxVal }) {
  const [prev, setPrev]   = useState(value);
  const [flash, setFlash] = useState(false);
  const max = maxVal ?? thresholdHigh ?? 100;

  useEffect(() => {
    if (value !== prev) {
      setFlash(true);
      setTimeout(() => setFlash(false), 600);
      setPrev(value);
    }
  }, [value, prev]);

  const isWarning =
    (thresholdHigh !== undefined && value > thresholdHigh) ||
    (thresholdLow  !== undefined && value < thresholdLow);

  const pct = Math.min(100, Math.max(0, ((value - minVal) / (max - minVal)) * 100));

  const trend = value > prev ? "▲" : value < prev ? "▼" : "—";

  return (
    <div className={`sensor-card ${flash ? "flash" : ""} ${isWarning ? "warning" : ""}`}>
      <div className="card-top">
        <div className="card-icon-wrap">{icon}</div>
        <span className="card-trend">{trend} LIVE</span>
      </div>
      <div>
        <div className="card-label">{label}</div>
        <div className="card-value">
          {typeof value === "number" ? value.toFixed(2) : "—"}
          <span className="card-unit"> {unit}</span>
        </div>
      </div>
      <div className="card-bar-wrap">
        <div className="card-bar">
          <div className="card-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="card-bar-labels">
          <span>{minVal}{unit}</span>
          <span>{max}{unit}</span>
        </div>
      </div>
    </div>
  );
}
