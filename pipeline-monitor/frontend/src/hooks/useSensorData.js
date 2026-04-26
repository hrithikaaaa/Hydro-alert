// hooks/useSensorData.js
// ─────────────────────────────────────────────────────────────
// Custom hook that polls the Flask backend every 2.5 seconds
// and returns the latest sensor readings + connection status.

import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:5000/api";
const POLL_INTERVAL = 2500; // ms

export function useSensorData() {
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("connecting"); // "connecting" | "live" | "error"
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [sensorRes, alertsRes] = await Promise.all([
        fetch(`${API_BASE}/sensor`),
        fetch(`${API_BASE}/alerts`),
      ]);

      if (!sensorRes.ok) throw new Error(`HTTP ${sensorRes.status}`);

      const sensorJson = await sensorRes.json();
      const alertsJson = await alertsRes.json();

      setData(sensorJson);
      setAlerts(alertsJson);
      setStatus("live");
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Fetch error:", err);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchData(); // immediate first fetch
    const interval = setInterval(fetchData, POLL_INTERVAL);
    return () => clearInterval(interval); // cleanup on unmount
  }, [fetchData]);

  return { data, alerts, status, lastUpdated };
}
