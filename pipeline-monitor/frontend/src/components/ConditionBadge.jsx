// components/ConditionBadge.jsx
// Supports: Normal / Leakage / Contamination

export function ConditionBadge({ condition }) {
  const config = {
    Normal:        { icon: "✅", sub: "● All systems normal",     cls: "normal"        },
    Leakage:       { icon: "🚨", sub: "⚠ Immediate action required", cls: "leakage"    },
    Contamination: { icon: "☣️", sub: "⚠ Water quality alert",    cls: "contamination" },
  };
  const { icon, sub, cls } = config[condition] ?? config["Normal"];

  return (
    <div className={`condition-badge ${cls}`}>
      <div className="condition-icon-wrap">{icon}</div>
      <div className="condition-text">
        <span className="condition-label">Pipeline Status</span>
        <span className="condition-value">{condition || "Connecting…"}</span>
      </div>
      <div className="condition-meta">
        <span className="condition-time">{new Date().toLocaleTimeString()}</span>
        <span className="condition-sub">{sub}</span>
      </div>
    </div>
  );
}
