import { Bell, Settings, ShieldCheck } from "lucide-react";

export function Navbar({ onAction }: { onAction: (label: string) => void }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-seal"><ShieldCheck size={20} /></div>
        <div>
          <strong>DIPLOMAT</strong>
          <span>Virtual Diplomatic Chamber</span>
        </div>
      </div>
      <div className="session-chip">
        <span className="session-dot" />
        <div>
          <small>Session 2026/08</small>
          <strong>Security Council</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <button type="button" className="icon-button" aria-label="Notifications" onClick={() => onAction("Notifications opened")}><Bell size={17} /></button>
        <button type="button" className="icon-button" aria-label="Settings" onClick={() => onAction("Session settings opened")}><Settings size={17} /></button>
        <button type="button" className="user-avatar" aria-label="User profile" onClick={() => onAction("Delegation profile opened")}>EM</button>
      </div>
    </header>
  );
}
