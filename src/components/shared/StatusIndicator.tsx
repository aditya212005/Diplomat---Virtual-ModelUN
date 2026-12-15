import type { DelegateStatus } from "@/types/delegate";

interface StatusIndicatorProps {
  status: DelegateStatus;
  label?: boolean;
}

export function StatusIndicator({ status, label = false }: StatusIndicatorProps) {
  return (
    <span className="status-indicator">
      <span className={`status-dot ${status}`} aria-hidden="true" />
      {label ? <span>{status === "online" ? "Online" : "Offline"}</span> : null}
    </span>
  );
}
