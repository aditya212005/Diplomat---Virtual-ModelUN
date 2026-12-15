"use client";

import Link from "next/link";
import { Plus, Settings2, Users, Radio, Copy, ShieldCheck } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectoryById } from "@/data/countryDirectory";

export default function OrganizerDashboard() {
  const { store } = useRoomStore();

  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link href="/organizer/dashboard" className="portal-brand">
          <ShieldCheck size={18} />
          <strong>DIPLOMAT</strong>
          <span>Organiser Portal</span>
        </Link>
        <div className="organiser-profile">Dr. Elena Marquez</div>
      </header>

      <div className="portal-content">
        <div className="portal-heading">
          <div>
            <span className="portal-kicker">ROOM MANAGEMENT</span>
            <h1>Diplomatic Rooms</h1>
            <p>Create and moderate independent committee simulations.</p>
          </div>
          <Link href="/organizer/rooms/create" className="primary-link">
            <Plus size={16} /> Create room
          </Link>
        </div>

        <div className="room-grid">
          {store.rooms.map((room) => {
            const committee = store.committeeConfigurations.find(
              (item) => item.id === room.committeeConfigurationId,
            );
            const applications = store.applications.filter((item) => item.roomId === room.id);
            const pending = applications.filter((item) => item.status === "pending").length;
            const participants = store.participants.filter((item) => item.roomId === room.id).length;
            return (
              <article className="room-card" key={room.id}>
                <div className="room-card-top">
                  <span className={`room-status ${room.status}`}>{room.status}</span>
                  <span className="room-code">{room.roomCode}</span>
                </div>
                <h2>{room.name}</h2>
                <p>{room.description}</p>
                <div className="room-meta">
                  <div><Users size={14} /><strong>{participants}</strong><span>Participants</span></div>
                  <div><Settings2 size={14} /><strong>{pending}</strong><span>Pending</span></div>
                  <div><Radio size={14} /><strong>{committee?.selectedCountryIds.length ?? 0}</strong><span>Countries</span></div>
                </div>
                <div className="committee-mini">
                  <span>Committee</span>
                  <strong>{committee?.name ?? "Not configured"}</strong>
                  <div>
                    {committee?.selectedCountryIds.slice(0, 6).map((countryId) => (
                      <span key={countryId} title={countryDirectoryById.get(countryId)?.officialName}>
                        {countryDirectoryById.get(countryId)?.flagIdentifier}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="room-card-actions">
                  <Link href={`/organizer/rooms/${room.id}`}>Manage room</Link>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/join/${room.invitationCode}`)}
                    aria-label={`Copy invitation link for ${room.name}`}
                  >
                    <Copy size={13} /> Invite
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
