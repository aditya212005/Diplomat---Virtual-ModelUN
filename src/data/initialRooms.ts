import type { CommitteeConfiguration } from "@/types/committee";
import type { RoomStore } from "@/types/room";

export const initialConfigurations: CommitteeConfiguration[] = [
  {
    id: "committee-security-2026",
    name: "United Nations Security Council",
    committeeType: "security-council",
    agenda: "Strengthening International Humanitarian Coordination During Armed Conflicts and Complex Emergencies.",
    selectedCountryIds: ["us", "gb", "fr", "ru", "cn", "jp", "br", "in", "au", "za", "mx", "ke", "de", "eg", "ng"],
    settings: { votingEnabled: true, speakingTimerSeconds: 180, allowObservers: true },
  },
  {
    id: "committee-crisis-2026",
    name: "Indo-Pacific Regional Crisis Council",
    committeeType: "crisis-council",
    agenda: "Coordinating a humanitarian response to a rapidly escalating regional emergency.",
    selectedCountryIds: ["jp", "kr", "cn", "au", "nz", "in", "ph", "id", "sg", "vn"],
    settings: { votingEnabled: false, speakingTimerSeconds: 120, allowObservers: true },
  },
];

export const initialRoomStore: RoomStore = {
  committeeConfigurations: initialConfigurations,
  rooms: [
    {
      id: "room-unsc-a7k2p9",
      name: "Global Security Simulation",
      description: "A procedural Security Council simulation focused on humanitarian coordination.",
      roomCode: "UNSC26",
      invitationCode: "inv-unsc-7N2Q",
      status: "open",
      organiser: { id: "user-organiser-1", fullName: "Dr. Elena Marquez", email: "elena@example.org", role: "organiser" },
      committeeConfigurationId: "committee-security-2026",
      maximumParticipants: 15,
      allowSelfSelection: false,
      allowDuplicateCountryAssignments: false,
      createdAt: "2026-12-10T09:00:00.000Z",
    },
    {
      id: "room-crisis-c4m8x2",
      name: "Indo-Pacific Crisis Room",
      description: "A cross-regional crisis committee examining coordinated emergency relief.",
      roomCode: "PACIFIC26",
      invitationCode: "inv-pacific-X9D4",
      status: "draft",
      organiser: { id: "user-organiser-2", fullName: "Marcus Chen", email: "marcus@example.org", role: "organiser" },
      committeeConfigurationId: "committee-crisis-2026",
      maximumParticipants: 10,
      allowSelfSelection: true,
      allowDuplicateCountryAssignments: false,
      createdAt: "2026-12-12T14:30:00.000Z",
    },
  ],
  invitations: [
    { id: "invite-1", roomId: "room-unsc-a7k2p9", invitationCode: "inv-unsc-7N2Q", status: "active", expiresAt: null },
    { id: "invite-2", roomId: "room-crisis-c4m8x2", invitationCode: "inv-pacific-X9D4", status: "active", expiresAt: null },
  ],
  applications: [
    {
      id: "application-1",
      roomId: "room-unsc-a7k2p9",
      fullName: "Amara Okoro",
      email: "amara@example.org",
      requestedCountryId: "eg",
      institution: "Lagos Diplomatic Academy",
      status: "pending",
      submittedAt: "2026-12-15T05:32:00.000Z",
      assignedCountryId: null,
    },
    {
      id: "application-2",
      roomId: "room-crisis-c4m8x2",
      fullName: "Noah Tan",
      email: "noah@example.org",
      requestedCountryId: "sg",
      institution: "Nanyang Policy Institute",
      status: "pending",
      submittedAt: "2026-12-15T05:40:00.000Z",
      assignedCountryId: null,
    },
  ],
  participants: [
    {
      id: "participant-1",
      roomId: "room-unsc-a7k2p9",
      applicationId: "application-approved-1",
      userId: "delegate-user-1",
      fullName: "Evelyn Mercer",
      email: "evelyn@example.org",
      countryId: "us",
      status: "connected",
    },
  ],
};
