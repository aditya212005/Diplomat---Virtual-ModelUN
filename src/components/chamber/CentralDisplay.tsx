import { Clock3, Radio } from "lucide-react";
import type { CommitteeInfo } from "@/types/committee";

export function CentralDisplay({ committee }: { committee: CommitteeInfo }) {
  return (
    <section className="central-display" aria-label="Committee display">
      <div className="display-header">
        <span className="display-kicker">COMMITTEE</span>
        <span className="session-live"><Radio size={11} /> {committee.sessionStatus}</span>
      </div>
      <h2>{committee.name}</h2>
      <p className="agenda-summary">{committee.agenda}</p>
      <div className="display-bottom">
        <div>
          <span>Current Speaker</span>
          <strong>{committee.currentSpeaker}</strong>
        </div>
        <div className="timer">
          <Clock3 size={13} />
          <strong>{committee.speakingTimer}</strong>
        </div>
      </div>
      <div className="agenda-item">{committee.agendaItem}</div>
    </section>
  );
}
