import type { CommitteeInfo } from "@/types/committee";
import type { CommitteeConfiguration } from "@/types/committee";

export const committeeInfo: CommitteeInfo = {
  name: "United Nations Security Council",
  agenda: "Strengthening International Humanitarian Coordination During Armed Conflicts and Complex Emergencies.",
  sessionStatus: "Open Debate",
  agendaItem: "Agenda Item 3 — Humanitarian Coordination",
  speakingTimer: "02:18",
  currentSpeaker: "United States",
};

export const sampleCommitteeConfiguration: CommitteeConfiguration = {
  id: "unsc-humanitarian-2026",
  name: "United Nations Security Council",
  committeeType: "security-council",
  agenda: "Strengthening International Humanitarian Coordination During Armed Conflicts and Complex Emergencies.",
  selectedCountryIds: ["us", "gb", "fr", "ru", "cn", "jp", "br", "in", "au", "za", "mx", "ke", "de", "eg", "ng"],
  settings: {
    votingEnabled: true,
    speakingTimerSeconds: 180,
    allowObservers: true,
  },
};
