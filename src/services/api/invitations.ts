import { createInvitation } from "./rooms";

export async function generateRoomInvitation(roomId: string) {
  return createInvitation(roomId);
}
