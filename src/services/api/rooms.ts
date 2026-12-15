import { apiRequest } from "./client";

export interface RoomCreatePayload {
  committee_id: string;
  room_name: string;
  agenda: string;
  description: string;
  max_participants: number;
  allow_self_selection: boolean;
  allow_duplicate_country_assignments: boolean;
  country_ids: string[];
}

export interface RoomResponse {
  id: string;
  committee_id: string;
  organiser_id: string;
  room_name: string;
  agenda: string;
  description: string;
  status: string;
  max_participants: number;
  allow_self_selection: boolean;
  allow_duplicate_country_assignments: boolean;
  country_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface InvitationResponse {
  id: string;
  room_id: string;
  invitation_url_code: string;
  expires_at: string | null;
  revoked_at: string | null;
}

export interface CommitteeCreatePayload {
  name: string;
  committee_type: string;
  description: string;
}

export function createCommittee(payload: CommitteeCreatePayload) {
  return apiRequest<{ id: string; name: string; committee_type: string; description: string }>("/api/committees", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createRoom(payload: RoomCreatePayload) {
  return apiRequest<RoomResponse>("/api/rooms", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listRooms() {
  return apiRequest<RoomResponse[]>("/api/rooms");
}

export function getRoom(roomId: string) {
  return apiRequest<RoomResponse>(`/api/rooms/${roomId}`);
}

export function updateRoom(roomId: string, updates: Record<string, unknown>) {
  return apiRequest<RoomResponse>(`/api/rooms/${roomId}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export function createInvitation(roomId: string) {
  return apiRequest<InvitationResponse>(`/api/rooms/${roomId}/invitations`, {
    method: "POST",
  });
}
