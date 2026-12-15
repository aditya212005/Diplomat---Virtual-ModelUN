"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  LockOpen,
  Pause,
  Play,
  Square,
  Megaphone,
  Check,
  X,
  Trash2,
} from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectoryById } from "@/data/countryDirectory";

function RoomManagementPageContent() {
  const params = useParams<{ roomId: string }>();
  const {
    store,
    approveApplication,
    rejectApplication,
    removeParticipant,
    reassignParticipant,
    updateRoom,
    updateApplication,
  } = useRoomStore();

  const room = store.rooms.find((item) => item.id === params.roomId);
  const committee = room
    ? store.committeeConfigurations.find((item) => item.id === room.committeeConfigurationId)
    : undefined;
  const applications = store.applications.filter((item) => item.roomId === params.roomId);
  const participants = store.participants.filter((item) => item.roomId === params.roomId);

  if (!room) {
    return <main className="portal-shell"><div className="not-found">Room not found.</div></main>;
  }


  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link href="/organizer/dashboard" className="portal-brand">
          <ArrowLeft size={16} /><strong>DIPLOMAT</strong><span>Room management</span>
        </Link>
        <Link href={`/room/${room.id}`} className="portal-chamber-link">Open chamber</Link>
      </header>

      <div className="management-layout">
        <section className="management-main">
          <div className="management-heading">
            <div>
              <span className={`room-status ${room.status}`}>{room.status}</span>
              <h1>{room.name}</h1>
              <p>{committee?.name} · {committee?.selectedCountryIds.length} countries</p>
            </div>
            <div className="session-controls">
              <button type="button" onClick={() => updateRoom(room.id, { status: "open" })}><Play size={14} /> Start</button>
              <button type="button" onClick={() => updateRoom(room.id, { status: "paused" })}><Pause size={14} /> Pause</button>
              <button type="button" onClick={() => updateRoom(room.id, { status: "locked" })}>
                {room.status === "locked" ? <LockOpen size={14} /> : <Lock size={14} />}
                {room.status === "locked" ? "Unlock" : "Lock"}
              </button>
              <button type="button" onClick={() => updateRoom(room.id, { status: "ended" })}><Square size={14} /> End</button>
            </div>
          </div>

          <div className="management-section">
            <div className="section-heading">
              <h2>Pending applications</h2>
              <span>{applications.filter((item) => item.status === "pending").length}</span>
            </div>
            {applications.filter((item) => item.status === "pending").map((application) => (
              <div className="application-row" key={application.id}>
                <div className="application-avatar">{application.fullName.slice(0, 2).toUpperCase()}</div>
                <div className="application-info">
                  <strong>{application.fullName}</strong>
                  <span>{application.email}</span>
                  <small>{application.institution || "Independent delegation"} · Requested {countryDirectoryById.get(application.requestedCountryId)?.officialName}</small>
                </div>
                <div className="application-actions">
                  <select
                    defaultValue={application.requestedCountryId}
                    aria-label={`Assign country to ${application.fullName}`}
                    onChange={(event) => updateApplication(application.id, { assignedCountryId: event.target.value })}
                  >
                    {committee?.selectedCountryIds.map((countryId) => {
                      const country = countryDirectoryById.get(countryId);
                      return country ? <option value={countryId} key={countryId}>{country.officialName}</option> : null;
                    })}
                  </select>
                  <button
                    type="button"
                    className="approve"
                    onClick={() => approveApplication(application.id, application.assignedCountryId ?? application.requestedCountryId)}
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button type="button" className="reject" onClick={() => rejectApplication(application.id)}><X size={13} /> Reject</button>
                </div>
              </div>
            ))}
            {!applications.some((item) => item.status === "pending") ? <div className="empty-admin">No pending applications.</div> : null}
          </div>

          <div className="management-section">
            <div className="section-heading"><h2>Approved participants</h2><span>{participants.length}</span></div>
            {participants.map((participant) => {
              return (
                <div className="participant-row" key={participant.id}>
                  <div className="application-avatar">{participant.fullName.slice(0, 2).toUpperCase()}</div>
                  <div className="application-info">
                    <strong>{participant.fullName}</strong>
                    <span>{participant.email}</span>
                  </div>
                  <select
                    value={participant.countryId}
                    onChange={(event) => reassignParticipant(participant.id, event.target.value)}
                    aria-label={`Change country for ${participant.fullName}`}
                  >
                    {committee?.selectedCountryIds.map((countryId) => {
                      const option = countryDirectoryById.get(countryId);
                      return option ? <option value={countryId} key={countryId}>{option.flagIdentifier} {option.officialName}</option> : null;
                    })}
                  </select>
                  <span className={`connection-status ${participant.status}`}>{participant.status}</span>
                  <button type="button" className="remove" onClick={() => removeParticipant(participant.id)} aria-label={`Remove ${participant.fullName}`}><Trash2 size={13} /></button>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="management-sidebar">
          <h2>Room access</h2>
          <div className="access-field"><span>Room ID</span><code>{room.id}</code></div>
          <div className="access-field"><span>Room code</span><code>{room.roomCode}</code></div>
          <div className="access-field"><span>Delegate invitation</span><code>/join/{room.invitationCode}</code></div>
          <button type="button" className="announcement-button" onClick={() => window.dispatchEvent(new CustomEvent("diplomat-announcement", { detail: "Organiser announcement sent." }))}>
            <Megaphone size={14} /> Send announcement
          </button>
        </aside>
      </div>
    </main>
  );

}

export default function RoomManagementPage() {
  return (
    <Suspense fallback={<main className="portal-shell"><div className="not-found">Loading room…</div></main>}>
      <RoomManagementPageContent />
    </Suspense>
  );
}
