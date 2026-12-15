export type Role = "organiser" | "moderator" | "delegate";

export type Permission =
  | "room.manage"
  | "room.moderate"
  | "participant.approve"
  | "participant.assign"
  | "participant.remove"
  | "session.control"
  | "invitation.manage"
  | "chamber.participate";

export const rolePermissions: Record<Role, Permission[]> = {
  organiser: [
    "room.manage",
    "room.moderate",
    "participant.approve",
    "participant.assign",
    "participant.remove",
    "session.control",
    "invitation.manage",
    "chamber.participate",
  ],
  moderator: [
    "room.moderate",
    "participant.approve",
    "participant.assign",
    "participant.remove",
    "session.control",
    "chamber.participate",
  ],
  delegate: ["chamber.participate"],
};
