export type DelegateStatus = "online" | "offline";

export interface DelegateAssignment {
  id: string;
  countryId: string;
  delegateName: string;
  status: DelegateStatus;
  position: string;
  isSpeaking: boolean;
  profileImageUrl?: string;
}

export interface Country {
  id: string;
  officialName: string;
  alpha2: string;
  alpha3: string;
  flagIdentifier: string;
  region?: string;
  metadata?: Record<string, string>;
}

export interface ChamberParticipant {
  country: Country;
  assignment: DelegateAssignment | null;
}

export interface Delegate {
  id: string;
  countryId: string;
  countryCode: string;
  countryName: string;
  flag: string;
  delegateName: string;
  status: DelegateStatus;
  position: string;
  isSpeaking: boolean;
  isAssigned: boolean;
}
