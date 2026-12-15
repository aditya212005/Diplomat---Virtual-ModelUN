export type CommitteeTab = "delegate" | "queue" | "committee";
export type CommitteeType = "security-council" | "general-assembly" | "crisis-council" | "regional" | "custom";

export interface CommitteeSettings {
  votingEnabled: boolean;
  speakingTimerSeconds: number;
  allowObservers: boolean;
}

export interface CommitteeConfiguration {
  id: string;
  name: string;
  committeeType: CommitteeType;
  agenda: string;
  selectedCountryIds: string[];
  settings: CommitteeSettings;
}

export interface CommitteeInfo {
  name: string;
  agenda: string;
  sessionStatus: string;
  agendaItem: string;
  speakingTimer: string;
  currentSpeaker: string;
}
