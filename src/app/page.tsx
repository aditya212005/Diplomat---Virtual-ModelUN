"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { Chamber } from "@/components/chamber/Chamber";
import { Navbar } from "@/components/layout/Navbar";
import { ControlPanel } from "@/components/layout/ControlPanel";
import { CommitteeTabs } from "@/components/committee/CommitteeTabs";
import { buildDelegates } from "@/data/countries";
import { committeeInfo, sampleCommitteeConfiguration } from "@/data/committee";
import type { CommitteeTab } from "@/types/committee";
import type { Delegate } from "@/types/delegate";

export default function Home() {
  const [configuration, setConfiguration] = useState(sampleCommitteeConfiguration);
  const delegates = useMemo(
    () => buildDelegates(configuration.selectedCountryIds),
    [configuration.selectedCountryIds],
  );
  const [selectedDelegate, setSelectedDelegate] = useState<Delegate>(delegates[0]);
  const [activeTab, setActiveTab] = useState<CommitteeTab>("delegate");
  const [queue, setQueue] = useState<Delegate[]>(delegates.filter((_, index) => [1, 2, 6].includes(index)));
  const [chairState, setChairState] = useState<"listening" | "announcing">("listening");
  const [announcement, setAnnouncement] = useState("The Chair is listening for procedural requests.");
  const [notification, setNotification] = useState<{ id: number; message: string } | null>(null);

  const activeSelectedDelegate: Delegate = delegates.find((delegate) => delegate.id === selectedDelegate.id) ?? delegates[0] ?? {
    id: "empty",
    countryId: "",
    countryCode: "",
    countryName: "No country selected",
    flag: "🏳",
    delegateName: "Seat unassigned",
    status: "offline",
    position: "No delegate assigned",
    isSpeaking: false,
    isAssigned: false,
  };
  const activeCommitteeInfo = {
    ...committeeInfo,
    name: configuration.name,
    agenda: configuration.agenda,
  };

  const currentSpeaker = delegates.find((delegate) => delegate.isSpeaking) ?? activeSelectedDelegate;
  const availableDelegates = useMemo(
    () => delegates.filter((delegate) =>
      delegate.id !== currentSpeaker.id &&
      !queue.some((queuedDelegate) => queuedDelegate.id === delegate.id),
    ),
    [queue, delegates, currentSpeaker.id],
  );

  function showNotification(message: string) {
    setNotification({ id: Date.now(), message });
  }

  function handleControlAction(label: string) {
    if (label === "Request to Speak") {
      setQueue((currentQueue) =>
        currentQueue.some((delegate) => delegate.id === activeSelectedDelegate.id)
          ? currentQueue
          : [...currentQueue, activeSelectedDelegate],
      );
      setActiveTab("queue");
      showNotification(`${activeSelectedDelegate.countryName} has been added to the mock speaking queue.`);
      return;
    }
    showNotification(`${label}: mock committee action recorded.`);
  }

  function handleAnnounce() {
    setChairState("announcing");
    setAnnouncement("The Chair recognises the United States delegation for a statement.");
    window.setTimeout(() => setChairState("listening"), 2600);
  }

  function removeFromQueue(delegateId: string) {
    setQueue((currentQueue) => currentQueue.filter((delegate) => delegate.id !== delegateId));
  }

  function addSelectedToQueue() {
    if (queue.some((delegate) => delegate.id === activeSelectedDelegate.id)) {
      showNotification(`${activeSelectedDelegate.countryName} is already in the queue.`);
      return;
    }
    setQueue((currentQueue) => [...currentQueue, activeSelectedDelegate]);
    showNotification(`${activeSelectedDelegate.countryName} added to the speaking queue.`);
  }

  function addDelegateToQueue(delegate: Delegate) {
    if (queue.some((queuedDelegate) => queuedDelegate.id === delegate.id)) return;
    setQueue((currentQueue) => [...currentQueue, delegate]);
    showNotification(`${delegate.countryName} added to the speaking queue.`);
  }

  return (
    <main className="app-shell">
      <Navbar onAction={showNotification} />
      <div className="workspace">
        <section className="main-column">
          <Chamber
            delegates={delegates}
            selectedDelegate={activeSelectedDelegate}
            committee={activeCommitteeInfo}
            chairState={chairState}
            announcement={announcement}
            onSelectDelegate={(delegate) => {
              setSelectedDelegate(delegate);
              setActiveTab("delegate");
            }}
            onAnnounce={handleAnnounce}
          />
          <ControlPanel onAction={handleControlAction} />
        </section>
        <CommitteeTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          delegate={activeSelectedDelegate}
          committee={activeCommitteeInfo}
          queue={queue}
          currentSpeaker={currentSpeaker}
          availableDelegates={availableDelegates}
          onRemoveFromQueue={removeFromQueue}
          onAddSelectedToQueue={addSelectedToQueue}
          onAddDelegate={addDelegateToQueue}
          onAction={showNotification}
          configuration={configuration}
          onConfigurationChange={setConfiguration}
        />
      </div>
      {notification ? (
        <div className="notification" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{notification.message}</span>
          <button type="button" onClick={() => setNotification(null)} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </div>
      ) : null}
    </main>
  );
}
