"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Camera, Mic, Clock3, Users, ShieldCheck } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectoryById } from "@/data/countryDirectory";

function DelegateLobbyPageContent() {
  const params = useParams<{ roomId: string }>();
  const { store } = useRoomStore();
  const room = store.rooms.find((item) => item.id === params.roomId);
  const committee = room
    ? store.committeeConfigurations.find((item) => item.id === room.committeeConfigurationId)
    : undefined;
  const participants = store.participants.filter((item) => item.roomId === params.roomId);

  if (!room || !committee) {
    return <main className="join-shell"><div className="join-card invalid"><h1>Room not found.</h1></div></main>;
  }


  const delegate = participants[0];

  return (
    <main className="lobby-shell">
      <header className="portal-header">
        <div className="portal-brand"><ShieldCheck size={18} /><strong>DIPLOMAT</strong><span>Delegate Lobby</span></div>
      </header>
      <div className="lobby-layout">
        <section className="lobby-main">
          <div className="lobby-status"><Clock3 size={16} /><span>{room.status === "open" ? "Waiting for organiser to start" : `Room status: ${room.status}`}</span></div>
          <h1>{committee.name}</h1>
          <p>{committee.agenda}</p>

          <div className="lobby-profile">
            <div className="lobby-avatar">{delegate ? delegate.fullName.slice(0, 2).toUpperCase() : "DL"}</div>
            <div>
              <span>Approved delegate</span>
              <strong>{delegate?.fullName ?? "Application pending approval"}</strong>
              {delegate ? (
                <small>{countryDirectoryById.get(delegate.countryId)?.flagIdentifier} {countryDirectoryById.get(delegate.countryId)?.officialName}</small>
              ) : null}
            </div>
          </div>

          <div className="device-placeholders">
            <button type="button"><Camera size={18} /><span>Camera</span><small>Placeholder</small></button>
            <button type="button"><Mic size={18} /><span>Microphone</span><small>Placeholder</small></button>
          </div>

          {room.status === "open" ? (
            <Link className="enter-chamber" href={`/room/${room.id}`}>Enter chamber</Link>
          ) : (
            <button type="button" className="enter-chamber disabled" disabled>Waiting for organiser</button>
          )}
        </section>

        <aside className="lobby-participants">
          <h2><Users size={15} /> Approved participants</h2>
          {participants.map((participant) => {
            const country = countryDirectoryById.get(participant.countryId);
            return (
              <div className="lobby-participant" key={participant.id}>
                <span>{country?.flagIdentifier}</span>
                <div><strong>{participant.fullName}</strong><small>{country?.officialName}</small></div>
                <i className={participant.status} />
              </div>
            );
          })}
        </aside>
      </div>
    </main>
  );
}

export default function DelegateLobbyPage() {
  return (
    <Suspense fallback={<main className="lobby-shell"><div className="not-found">Loading lobby…</div></main>}>
      <DelegateLobbyPageContent />
    </Suspense>
  );
}
