import type { CommitteeConfiguration } from "./committee";

export type RoomStatus = "draft" | "locked" | "open" | "paused" | "ended";
export type ApplicationStatus = "pending" | "approved" | "rejected";
export type ParticipantStatus = "waiting" | "connected" | "disconnected";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: "organiser" | "moderator" | "delegate";
}

export interface Invitation {
  id: string;
  roomId: string;
  invitationCode: string;
  status: "active" | "expired" | "revoked";
  expiresAt: string | null;
}

export interface RegistrationApplication {
  id: string;
  roomId: string;
  fullName: string;
  email: string;
  requestedCountryId: string;
  institution: string;
  status: ApplicationStatus;
  submittedAt: string;
  assignedCountryId: string | null;
}

export interface RoomParticipant {
  id: string;
  roomId: string;
  applicationId: string;
  userId: string;
  fullName: string;
  email: string;
  countryId: string;
  status: ParticipantStatus;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  roomCode: string;
  invitationCode: string;
  status: RoomStatus;
  organiser: User;
  committeeConfigurationId: string;
  maximumParticipants: number;
  allowSelfSelection: boolean;
  allowDuplicateCountryAssignments: boolean;
  createdAt: string;
}

export interface RoomStore {
  rooms: Room[];
  committeeConfigurations: CommitteeConfiguration[];
  invitations: Invitation[];
  applications: RegistrationApplication[];
  participants: RoomParticipant[];
}
