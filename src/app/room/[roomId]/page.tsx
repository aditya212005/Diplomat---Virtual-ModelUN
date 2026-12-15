"use client";

import { Suspense, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { useRoomStore } from "@/data/roomStore";
import { countryDirectoryById } from "@/data/countryDirectory";
import { Chamber } from "@/components/chamber/Chamber";
import { Navbar } from "@/components/layout/Navbar";
import { ControlPanel } from "@/components/layout/ControlPanel";
import { CommitteeTabs } from "@/components/committee/CommitteeTabs";
import type { CommitteeTab } from "@/types/committee";
import type { Delegate } from "@/types/delegate";

function RoomChamberContent() {
  const params = useParams<{ roomId: string }>();
  const { store } = useRoomStore();
  const room = store.rooms.find((item) => item.id === params.roomId);
  const configuration = room ? store.committeeConfigurations.find((item) => item.id === room.committeeConfigurationId) : undefined;
  const delegates = useMemo(() => {
    if (!configuration) return [];
    const participants = store.participants.filter((item) => item.roomId === params.roomId);
    return configuration.selectedCountryIds.flatMap((countryId) => {
      const country = countryDirectoryById.get(countryId);
      if (!country) return [];
      const participant = participants.find((item) => item.countryId === countryId);
      return [{
        id: participant?.id ?? `${countryId}-unassigned`,
        countryId,
        countryCode: country.alpha3,
        countryName: country.officialName,
        flag: country.flagIdentifier,
        delegateName: participant?.fullName ?? "Seat unassigned",
        status: participant ? "online" : "offline",
        position: participant ? "Approved delegate" : "No delegate assigned",
        isSpeaking: false,
        isAssigned: Boolean(participant),
      } as Delegate];
    });
  }, [configuration, params.roomId, store.participants]);
  const [selectedDelegate, setSelectedDelegate] = useState<Delegate | null>(delegates[0] ?? null);
  const [activeTab, setActiveTab] = useState<CommitteeTab>("delegate");
  const [queue, setQueue] = useState<Delegate[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [chairState, setChairState] = useState<"listening" | "announcing">("listening");
  const [announcement, setAnnouncement] = useState("The Chair is listening for procedural requests.");

  if (!room || !configuration) {
    return <main className="join-shell"><div className="join-card invalid"><h1>Room not found or no chamber access.</h1></div></main>;
  }
  if (delegates.length === 0) {
    return <main className="join-shell"><div className="join-card invalid"><h1>No participating countries have been configured.</h1></div></main>;
  }

  const activeDelegate = delegates.find((delegate) => delegate.id === selectedDelegate?.id) ?? delegates[0];
  const currentSpeaker = delegates.find((delegate) => delegate.isSpeaking) ?? activeDelegate;
  const committeeInfo = {
    name: configuration.name,
    agenda: configuration.agenda,
    sessionStatus: room.status === "open" ? "Open Debate" : room.status,
    agendaItem: "Active room agenda",
    speakingTimer: "02:18",
    currentSpeaker: currentSpeaker.countryName,
  };

  function handleAnnounce() {
    setChairState("announcing");
    setAnnouncement("The organiser has authorised a mock Chairperson statement.");
    window.setTimeout(() => setChairState("listening"), 2600);
  }

  return (
    <main className="app-shell">
      <Navbar onAction={setNotification} />
      <div className="workspace">
        <section className="main-column">
          <Chamber delegates={delegates} selectedDelegate={activeDelegate} committee={committeeInfo} chairState={chairState} announcement={announcement}
            onSelectDelegate={(delegate) => { setSelectedDelegate(delegate); setActiveTab("delegate"); }}
            onAnnounce={handleAnnounce}
          />
          <ControlPanel onAction={(label) => { setNotification(`${label}: mock room action recorded.`); if (label === "Request to Speak") setActiveTab("queue"); }} />
        </section>
        <CommitteeTabs
          activeTab={activeTab} onTabChange={setActiveTab} delegate={activeDelegate} committee={committeeInfo}
          queue={queue} currentSpeaker={currentSpeaker}
          availableDelegates={delegates.filter((delegate) => !queue.some((item) => item.id === delegate.id))}
          onRemoveFromQueue={(delegateId) => setQueue((current) => current.filter((item) => item.id !== delegateId))}
          onAddSelectedToQueue={() => setQueue((current) => current.some((item) => item.id === activeDelegate.id) ? current : [...current, activeDelegate])}
          onAddDelegate={(delegate) => setQueue((current) => current.some((item) => item.id === delegate.id) ? current : [...current, delegate])}
          onAction={setNotification} configuration={configuration} onConfigurationChange={() => undefined}
        />
      </div>
      {notification ? <div className="notification" role="status"><CheckCircle2 size={16} /><span>{notification}</span><button type="button" onClick={() => setNotification(null)} aria-label="Dismiss notification"><X size={14} /></button></div> : null}
    </main>
  );
}

export default function RoomChamberPage() {
  return (
    <Suspense fallback={<main className="join-shell"><div className="join-card"><h1>Loading chamber…</h1></div></main>}>
      <RoomChamberContent />
    </Suspense>
  );
}
