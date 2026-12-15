"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";

export default function JoinByCodePage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { store } = useRoomStore();

  function handleJoin() {
    const room = store.rooms.find((item) => item.roomCode.toUpperCase() === code.trim().toUpperCase());
    if (!room) {
      setError("No active room matches this access code.");
      return;
    }
    const invitation = store.invitations.find((item) => item.roomId === room.id && item.status === "active");
    if (!invitation) {
      setError("This room has no active delegate invitation.");
      return;
    }
    router.push(`/join/${invitation.invitationCode}`);
  }

  return (
    <main className="join-shell">
      <div className="join-card">
        <div className="join-brand"><ShieldCheck size={18} /><strong>DIPLOMAT</strong></div>
        <span>ROOM ACCESS</span>
        <h1>Enter room code</h1>
        <label className="join-code-field">
          <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="DIP-XXXXXX" />
        </label>
        {error ? <p role="alert">{error}</p> : null}
        <button type="button" onClick={handleJoin} disabled={!code.trim()} className="enter-chamber">Continue</button>
      </div>
    </main>
  );
}
