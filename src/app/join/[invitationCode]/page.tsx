"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectoryById } from "@/data/countryDirectory";

function JoinRoomContent() {
  const params = useParams<{ invitationCode: string }>();
  const { store, submitApplication } = useRoomStore();
  const invitation = store.invitations.find((item) => item.invitationCode === params.invitationCode && item.status === "active");
  const room = invitation ? store.rooms.find((item) => item.id === invitation.roomId) : undefined;
  const committee = room ? store.committeeConfigurations.find((item) => item.id === room.committeeConfigurationId) : undefined;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [requestedCountryId, setRequestedCountryId] = useState("");
  const [institution, setInstitution] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!room || !committee) {
    return (
      <main className="join-shell">
        <div className="join-card invalid">
          <span>INVITATION NOT FOUND</span><h1>This invitation is not active.</h1>
          <p>Check the invitation link or ask the organiser for a new one.</p>
          <Link href="/">Return to DIPLOMAT</Link>
        </div>
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="join-shell">
        <div className="join-card pending">
          <CheckCircle2 size={34} /><span>APPLICATION SUBMITTED</span>
          <h1>Pending organiser approval</h1>
          <p>Your request for {committee.name} has been sent to {room.organiser.fullName}. You will receive room access after approval.</p>
          <div className="pending-room">{room.name}</div>
          <Link href={`/room/${room.id}/lobby`}>View lobby status</Link>
        </div>
      </main>
    );
  }

  function handleSubmit() {
    if (!room || !committee || !fullName.trim() || !email.trim()) return;
    submitApplication({
      roomId: room.id,
      fullName,
      email,
      requestedCountryId: requestedCountryId || committee.selectedCountryIds[0] || "",
      institution,
    });
    setSubmitted(true);
  }

  return (
    <main className="join-shell">
      <div className="join-layout">
        <aside className="join-summary">
          <div className="join-brand"><ShieldCheck size={18} /><strong>DIPLOMAT</strong></div>
          <span className="portal-kicker">DELEGATE INVITATION</span>
          <h1>{committee.name}</h1><p>{room.description}</p>
          <div className="join-info"><span>Agenda</span><strong>{committee.agenda}</strong></div>
          <div className="join-info"><span>Organiser</span><strong>{room.organiser.fullName}</strong><small>{room.organiser.email}</small></div>
          <div className="join-countries"><span>Participating countries</span><div>
            {committee.selectedCountryIds.map((countryId) => {
              const country = countryDirectoryById.get(countryId);
              return country ? <span key={countryId} title={country.officialName}>{country.flagIdentifier}</span> : null;
            })}
          </div></div>
        </aside>
        <section className="join-form">
          <span className="portal-kicker">REGISTRATION</span><h2>Delegate registration</h2>
          <label><span>Full name</span><input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" /></label>
          <label><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="delegate@example.org" /></label>
          {room.allowSelfSelection ? (
            <label><span>Requested country</span><select value={requestedCountryId} onChange={(event) => setRequestedCountryId(event.target.value)}>
              <option value="">Select a country</option>
              {committee.selectedCountryIds.map((countryId) => {
                const country = countryDirectoryById.get(countryId);
                return country ? <option value={countryId} key={countryId}>{country.flagIdentifier} {country.officialName}</option> : null;
              })}
            </select></label>
          ) : (
            <div className="assigned-country-note"><span>Country assignment</span><strong>The organiser will assign your country.</strong></div>
          )}
          <label><span>Institution or delegation <small>Optional</small></span><input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="University or organisation" /></label>
          <button type="button" onClick={handleSubmit} disabled={!fullName.trim() || !email.trim() || (room.allowSelfSelection && !requestedCountryId)}>Submit registration</button>
          <p className="mock-note">Mock registration: applications require organiser approval. No secure backend authentication is active.</p>
        </section>
      </div>
    </main>
  );
}

export default function JoinRoomPage() {
  return (
    <Suspense fallback={<main className="join-shell"><div className="join-card"><h1>Loading invitation…</h1></div></main>}>
      <JoinRoomContent />
    </Suspense>
  );
}
