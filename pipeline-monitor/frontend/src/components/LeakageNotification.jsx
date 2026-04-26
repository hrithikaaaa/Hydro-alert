// components/LeakageNotification.jsx
// Handles toast + browser notification for Leakage AND Contamination

import { useEffect, useRef, useState } from "react";

const ALERT_CONFIG = {
  Leakage: {
    title:   "Pipeline Leakage Detected!",
    msg:     "Immediate attention required · Mangaluru network",
    icon:    "🚨",
    color:   "#f43f5e",
    bg:      "linear-gradient(135deg, #2a0a0a 0%, #1a0808 100%)",
    border:  "#f43f5e",
    shadow:  "rgba(244,63,94,0.4)",
    notifBody: "Leakage detected in the pipeline near Mangaluru. Check immediately.",
  },
  Contamination: {
    title:   "Water Contamination Detected!",
    msg:     "Water quality alert · Check turbidity levels",
    icon:    "☣️",
    color:   "#f59e0b",
    bg:      "linear-gradient(135deg, #2a1a00 0%, #1a1000 100%)",
    border:  "#f59e0b",
    shadow:  "rgba(245,158,11,0.4)",
    notifBody: "Water contamination detected in the pipeline near Mangaluru.",
  },
};

export function LeakageNotification({ condition }) {
  const [visible, setVisible]   = useState(false);
  const [exiting, setExiting]   = useState(false);
  const [cfg, setCfg]           = useState(ALERT_CONFIG.Leakage);
  const prevCondition           = useRef(null);
  const timerRef                = useRef(null);

  useEffect(() => {
    const isAlert = condition === "Leakage" || condition === "Contamination";
    const wasAlert = prevCondition.current === "Leakage" || prevCondition.current === "Contamination";

    if (isAlert && condition !== prevCondition.current) {
      const config = ALERT_CONFIG[condition];
      setCfg(config);
      setExiting(false);
      setVisible(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(dismiss, 8000);

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(`HydroAlert — ${config.title}`, {
          body: config.notifBody,
          tag:  "hydro-alert",
        });
      }
    }

    if (!isAlert && wasAlert) dismiss();
    prevCondition.current = condition;
  }, [condition]);

  function dismiss() {
    setExiting(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), 400);
  }

  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (!visible) return null;

  return (
    <div style={{
      position:     "fixed",
      top:          "1.5rem",
      right:        "1.5rem",
      zIndex:       99999,
      display:      "flex",
      alignItems:   "center",
      gap:          "0.85rem",
      background:   cfg.bg,
      border:       `1.5px solid ${cfg.border}`,
      borderRadius: "14px",
      padding:      "1rem 1.25rem",
      minWidth:     "320px",
      maxWidth:     "420px",
      boxShadow:    `0 0 40px ${cfg.shadow}, 0 8px 32px rgba(0,0,0,0.7)`,
      animation:    exiting
        ? "toastOut 0.4s ease forwards"
        : "toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards",
    }}>
      <style>{`
        @keyframes toastIn  { from{opacity:0;transform:translateX(110%) scale(0.9)} to{opacity:1;transform:translateX(0) scale(1)} }
        @keyframes toastOut { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(110%)} }
        @keyframes sirenSpin { 0%,100%{transform:rotate(-15deg)} 50%{transform:rotate(15deg)} }
      `}</style>

      <div style={{ fontSize:"2.2rem", animation:"sirenSpin 0.5s ease-in-out infinite", flexShrink:0 }}>
        {cfg.icon}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:"0.25rem", flex:1 }}>
        <span style={{ fontWeight:700, fontSize:"0.95rem", color:cfg.color, fontFamily:"'Inter',sans-serif" }}>
          {cfg.title}
        </span>
        <span style={{ fontSize:"0.75rem", color:"#5a6a82", fontFamily:"'JetBrains Mono',monospace" }}>
          {cfg.msg}
        </span>
      </div>

      <button onClick={dismiss} style={{
        background:   `rgba(${cfg.color === "#f43f5e" ? "244,63,94" : "245,158,11"},0.15)`,
        border:       `1px solid ${cfg.border}`,
        borderRadius: "6px", color: cfg.color,
        fontSize:"0.85rem", cursor:"pointer",
        padding:"0.3rem 0.6rem", flexShrink:0,
      }}>✕</button>
    </div>
  );
}
