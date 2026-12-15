import { Mic2, UserRound } from "lucide-react";
import type { Delegate } from "@/types/delegate";
import { CountryFlag } from "@/components/shared/CountryFlag";
import { StatusIndicator } from "@/components/shared/StatusIndicator";

export function DelegateProfile({ delegate }: { delegate: Delegate }) {
  return (
    <>
      <div className="delegate-heading">
        <CountryFlag flag={delegate.flag} countryName={delegate.countryName} size="large" />
        <div>
          <span className="country-code">{delegate.countryCode}</span>
          <h2>{delegate.countryName}</h2>
        </div>
      </div>

      <div className="delegate-person">
        <div className="profile-avatar" aria-label={`Placeholder profile for ${delegate.delegateName}`}>
          <UserRound size={32} />
        </div>
        <div>
          <strong>{delegate.delegateName}</strong>
          <span className="profile-role">{delegate.isAssigned ? delegate.position : "No delegate assigned"}</span>
        </div>
      </div>

      <div className="delegate-state-row">
        <span className="state-item">
          <StatusIndicator status={delegate.status} label />
        </span>
        <span className={`speaking-state ${delegate.isSpeaking ? "active" : ""}`}>
          <Mic2 size={14} />
          {delegate.isSpeaking ? "Currently speaking" : "Not speaking"}
        </span>
      </div>

      <div className="diplomatic-position">
        <span>Diplomatic position</span>
        <p>{delegate.position}</p>
      </div>
    </>
  );
}
