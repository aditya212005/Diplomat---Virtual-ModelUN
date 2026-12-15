import { Mic } from "lucide-react";
import type { Delegate } from "@/types/delegate";
import { CountryFlag } from "@/components/shared/CountryFlag";
import { StatusIndicator } from "@/components/shared/StatusIndicator";

interface DelegateSeatProps {
  delegate: Delegate;
  selected: boolean;
  onSelect: (delegate: Delegate) => void;
  position: { left: string; top: string };
}

export function DelegateSeat({ delegate, selected, onSelect, position }: DelegateSeatProps) {
  return (
    <button
      type="button"
      className={`delegate-seat ${selected ? "selected" : ""} ${delegate.isSpeaking ? "speaking" : ""} ${delegate.isAssigned ? "" : "unassigned"}`}
      style={position}
      onClick={() => onSelect(delegate)}
      aria-label={`Select ${delegate.countryName}, represented by ${delegate.delegateName}`}
      aria-pressed={selected}
    >
      {delegate.isSpeaking ? (
        <span className="speaking-ring" aria-label="Currently speaking">
          <Mic size={11} />
        </span>
      ) : null}
      <span className="seat-avatar">
        <CountryFlag flag={delegate.flag} countryName={delegate.countryName} size="small" />
      </span>
      <span className="seat-nameplate">
        <strong>{delegate.countryCode}</strong>
        <StatusIndicator status={delegate.status} />
      </span>
    </button>
  );
}
