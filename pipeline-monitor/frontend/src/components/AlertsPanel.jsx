// components/AlertsPanel.jsx
// Supports critical (Leakage) and warning (Contamination) alerts

export function AlertsPanel({ alerts }) {
  return (
    <div className="alerts-panel">
      <div className="panel-header">
        <span>🔔 Alert Log</span>
        <span className="gsm-badge">GSM Ready</span>
      </div>

      {alerts.length === 0 ? (
        <div className="no-alerts">
          <span className="no-alerts-icon">🛡️</span>
          <span>No alerts — pipeline is normal</span>
        </div>
      ) : (
        <ul className="alert-list">
          {alerts.map((a, i) => (
            <li key={i} className={`alert-item ${a.severity}`}>
              <div className="alert-dot" />
              <span className="alert-msg">{a.message}</span>
              <span className="alert-time">
                {new Date(a.timestamp).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="gsm-placeholder">
        <div className="gsm-icon">📱</div>
        <div className="gsm-text">
          <span>GSM Alert Integration</span>
          <small>Connect SIM800L → SMS on Leakage or Contamination</small>
        </div>
      </div>
    </div>
  );
}
