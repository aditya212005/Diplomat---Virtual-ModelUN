"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Plus } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectory, searchCountries } from "@/data/countryDirectory";
import type { CommitteeConfiguration, CommitteeType } from "@/types/committee";

export default function CreateRoomPage() {
  const { store, createRoom, saveConfiguration } = useRoomStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [committeeName, setCommitteeName] = useState("");
  const [committeeType, setCommitteeType] = useState<CommitteeType>("custom");
  const [agenda, setAgenda] = useState("");
  const [maximumParticipants, setMaximumParticipants] = useState(15);
  const [allowSelfSelection, setAllowSelfSelection] = useState(true);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [selectedCountryIds, setSelectedCountryIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [createdLink, setCreatedLink] = useState<string | null>(null);

  const searchResults = searchCountries(searchQuery).slice(0, 12);

  function toggleCountry(countryId: string) {
    setSelectedCountryIds((current) =>
      current.includes(countryId)
        ? current.filter((id) => id !== countryId)
        : [...current, countryId],
    );
  }

  function handleCreate() {
    if (!name.trim() || !committeeName.trim()) return;
    const configuration: CommitteeConfiguration = {
      id: `committee-${crypto.randomUUID().slice(0, 8)}`,
      name: committeeName,
      committeeType,
      agenda,
      selectedCountryIds,
      settings: {
        votingEnabled: committeeType === "security-council",
        speakingTimerSeconds: 180,
        allowObservers: true,
      },
    };
    saveConfiguration(configuration);
    const room = createRoom({
      name,
      description,
      maximumParticipants,
      allowSelfSelection,
      allowDuplicateCountryAssignments: allowDuplicates,
      organiser: store.rooms[0]?.organiser ?? {
        id: "organiser-default",
        fullName: "Room Organiser",
        email: "organiser@example.org",
        role: "organiser",
      },
      committeeConfigurationId: configuration.id,
    });
    setCreatedLink(`${window.location.origin}/join/${room.invitationCode}`);
  }

  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link href="/organizer/dashboard" className="portal-brand">
          <ArrowLeft size={16} /><strong>DIPLOMAT</strong><span>Room setup</span>
        </Link>
      </header>
      <div className="setup-layout">
        <section className="setup-main">
          <span className="portal-kicker">NEW DIPLOMATIC SIMULATION</span>
          <h1>Create a room</h1>

          <div className="form-section">
            <h2>1. Room details</h2>
            <label><span>Simulation name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Global Climate Negotiations" /></label>
            <label><span>Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the purpose and context of this simulation." /></label>
          </div>

          <div className="form-section">
            <h2>2. Committee</h2>
            <div className="form-grid">
              <label><span>Committee name</span><input value={committeeName} onChange={(event) => setCommitteeName(event.target.value)} placeholder="United Nations Committee" /></label>
              <label>
                <span>Committee type</span>
                <select value={committeeType} onChange={(event) => setCommitteeType(event.target.value as CommitteeType)}>
                  <option value="security-council">Security Council</option>
                  <option value="general-assembly">General Assembly</option>
                  <option value="crisis-council">Crisis Council</option>
                  <option value="regional">Regional Committee</option>
                  <option value="custom">Custom Committee</option>
                </select>
              </label>
            </div>
            <label><span>Agenda</span><textarea value={agenda} onChange={(event) => setAgenda(event.target.value)} placeholder="Define the committee agenda." /></label>
          </div>

          <div className="form-section">
            <h2>3. Participation</h2>
            <div className="form-grid">
              <label><span>Maximum participants</span><input type="number" min={1} max={200} value={maximumParticipants} onChange={(event) => setMaximumParticipants(Number(event.target.value))} /></label>
              <label className="toggle-row"><input type="checkbox" checked={allowSelfSelection} onChange={(event) => setAllowSelfSelection(event.target.checked)} /><span>Delegates may request countries</span></label>
              <label className="toggle-row"><input type="checkbox" checked={allowDuplicates} onChange={(event) => setAllowDuplicates(event.target.checked)} /><span>Allow duplicate country assignments</span></label>
            </div>

            <label><span>Search participating countries</span><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search by name or ISO code" /></label>
            <div className="country-picker">
              {searchResults.map((country) => {
                const selected = selectedCountryIds.includes(country.id);
                return (
                  <button type="button" key={country.id} className={selected ? "selected" : ""} onClick={() => toggleCountry(country.id)}>
                    <span>{country.flagIdentifier}</span>
                    <strong>{country.officialName}</strong>
                    <small>{country.alpha3}</small>
                    {selected ? <Check size={13} /> : <Plus size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="button" className="create-room-button" onClick={handleCreate} disabled={!name.trim() || !committeeName.trim()}>
            Create room
          </button>
        </section>

        <aside className="setup-summary">
          <span className="section-label">ROOM SUMMARY</span>
          <h2>{name || "Untitled simulation"}</h2>
          <p>{description || "No room description yet."}</p>
          <div className="summary-line"><span>Committee</span><strong>{committeeName || "Not set"}</strong></div>
          <div className="summary-line"><span>Countries</span><strong>{selectedCountryIds.length}</strong></div>
          <div className="summary-countries">
            {selectedCountryIds.map((countryId) => {
              const country = countryDirectory.find((item) => item.id === countryId);
              return country ? (
                <span key={countryId} title={country.officialName}>{country.flagIdentifier}</span>
              ) : null;
            })}
          </div>
          {createdLink ? (
            <div className="created-link">
              <span>Delegate invitation created</span>
              <div><input readOnly value={createdLink} /><button type="button" onClick={() => navigator.clipboard?.writeText(createdLink)} aria-label="Copy invitation link"><Copy size={14} /></button></div>
              <Link href="/organizer/dashboard">Open organiser dashboard</Link>
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
