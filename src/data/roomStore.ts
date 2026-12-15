"use client";

import { useSyncExternalStore } from "react";
import { initialRoomStore } from "./initialRooms";
import type { CommitteeConfiguration } from "@/types/committee";
import type {
  RegistrationApplication,
  Room,
  RoomParticipant,
  RoomStore,
} from "@/types/room";

const STORAGE_KEY = "diplomat-room-store-v1";

export function loadRoomStore(): RoomStore {
  if (typeof window === "undefined") return initialRoomStore;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as RoomStore : initialRoomStore;
  } catch {
    return initialRoomStore;
  }
}

export function useRoomStore() {
  const snapshot = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("diplomat-room-store", onStoreChange);
      return () => window.removeEventListener("diplomat-room-store", onStoreChange);
    },
    () => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ?? JSON.stringify(initialRoomStore);
    },
    () => JSON.stringify(initialRoomStore),
  );
  const store = JSON.parse(snapshot) as RoomStore;

  function persist(next: RoomStore) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("diplomat-room-store"));
  }

  function createRoom(
    room: Omit<Room, "id" | "roomCode" | "invitationCode" | "createdAt" | "status">,
  ) {
    const roomId = `room-${crypto.randomUUID().slice(0, 8)}`;
    const roomCode = `DIP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const invitationCode = `inv-${crypto.randomUUID().slice(0, 12)}`;
    const createdRoom: Room = {
      ...room,
      id: roomId,
      roomCode,
      invitationCode,
      status: "draft",
      createdAt: new Date().toISOString(),
    };
    const latest = loadRoomStore();
    persist({
      ...latest,
      rooms: [...latest.rooms, createdRoom],
      invitations: [
        ...latest.invitations,
        { id: `invite-${crypto.randomUUID()}`, roomId, invitationCode, status: "active", expiresAt: null },
      ],
    });
    return createdRoom;
  }

  function saveConfiguration(configuration: CommitteeConfiguration) {
    const latest = loadRoomStore();
    persist({
      ...latest,
      committeeConfigurations: [
        ...latest.committeeConfigurations.filter((item) => item.id !== configuration.id),
        configuration,
      ],
    });
  }

  function submitApplication(application: Omit<RegistrationApplication, "id" | "status" | "submittedAt" | "assignedCountryId">) {
    persist({
      ...store,
      applications: [
        ...store.applications,
        {
          ...application,
          id: `application-${crypto.randomUUID().slice(0, 8)}`,
          status: "pending",
          submittedAt: new Date().toISOString(),
          assignedCountryId: null,
        },
      ],
    });
  }

  function updateApplication(applicationId: string, updates: Partial<RegistrationApplication>) {
    persist({
      ...store,
      applications: store.applications.map((application) =>
        application.id === applicationId ? { ...application, ...updates } : application,
      ),
    });
  }

  function approveApplication(applicationId: string, countryId: string) {
    const application = store.applications.find((item) => item.id === applicationId);
    if (!application) return;
    const room = store.rooms.find((item) => item.id === application.roomId);
    const isDuplicate = store.participants.some((participant) =>
      participant.roomId === application.roomId && participant.countryId === countryId,
    );
    if (isDuplicate && !room?.allowDuplicateCountryAssignments) return;

    const participant: RoomParticipant = {
      id: `participant-${crypto.randomUUID().slice(0, 8)}`,
      roomId: application.roomId,
      applicationId,
      userId: `delegate-${crypto.randomUUID().slice(0, 8)}`,
      fullName: application.fullName,
      email: application.email,
      countryId,
      status: "waiting",
    };
    persist({
      ...store,
      applications: store.applications.map((item) =>
        item.id === applicationId
          ? { ...item, status: "approved", assignedCountryId: countryId }
          : item,
      ),
      participants: [...store.participants, participant],
    });
  }

  function rejectApplication(applicationId: string) {
    updateApplication(applicationId, { status: "rejected" });
  }

  function removeParticipant(participantId: string) {
    persist({
      ...store,
      participants: store.participants.filter((participant) => participant.id !== participantId),
    });
  }

  function reassignParticipant(participantId: string, countryId: string) {
    const participant = store.participants.find((item) => item.id === participantId);
    if (!participant) return;
    const room = store.rooms.find((item) => item.id === participant.roomId);
    const isDuplicate = store.participants.some((item) =>
      item.id !== participantId &&
      item.roomId === participant.roomId &&
      item.countryId === countryId,
    );
    if (isDuplicate && !room?.allowDuplicateCountryAssignments) return;
    persist({
      ...store,
      participants: store.participants.map((item) =>
        item.id === participantId ? { ...item, countryId } : item,
      ),
    });
  }

  function updateRoom(roomId: string, updates: Partial<Room>) {
    persist({
      ...store,
      rooms: store.rooms.map((room) => room.id === roomId ? { ...room, ...updates } : room),
    });
  }

  return {
    store,
    persist,
    createRoom,
    saveConfiguration,
    submitApplication,
    updateApplication,
    approveApplication,
    rejectApplication,
    removeParticipant,
    reassignParticipant,
    updateRoom,
  };
}
