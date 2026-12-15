import { apiRequest } from "./client";

export interface ParticipantResponse {
  id: string;
  room_id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  institution: string;
  requested_country_id: string | null;
  assigned_country_id: string | null;
  application_status: "pending" | "approved" | "rejected";
}

export interface ParticipantRegistrationPayload {
  invitation_code: string;
  full_name: string;
  email: string;
  institution: string;
  requested_country_id: string | null;
}

export function registerParticipant(roomId: string, payload: ParticipantRegistrationPayload) {
  return apiRequest<ParticipantResponse>(`/api/rooms/${roomId}/register`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listParticipants(roomId: string) {
  return apiRequest<ParticipantResponse[]>(`/api/rooms/${roomId}/participants`);
}

export function getParticipant(participantId: string) {
  return apiRequest<ParticipantResponse>(`/api/participants/${participantId}`);
}

export function getParticipantStatus(participantId: string) {
  return apiRequest<{
    participant_id: string;
    room_id: string;
    application_status: string;
    assigned_country_id: string | null;
  }>(`/api/participants/${participantId}/status`);
}

export function approveParticipant(participantId: string) {
  return apiRequest<ParticipantResponse>(`/api/participants/${participantId}/approve`, {
    method: "PATCH",
  });
}

export function rejectParticipant(participantId: string) {
  return apiRequest<ParticipantResponse>(`/api/participants/${participantId}/reject`, {
    method: "PATCH",
  });
}

export function assignParticipantCountry(participantId: string, countryId: string) {
  return apiRequest<ParticipantResponse>(`/api/participants/${participantId}/assign-country`, {
    method: "PATCH",
    body: JSON.stringify({ country_id: countryId }),
  });
}
