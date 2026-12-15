"use client";

import { Landmark, ListMusic, UserRound } from "lucide-react";
import type { CommitteeTab, CommitteeInfo, CommitteeConfiguration } from "@/types/committee";
import type { Delegate } from "@/types/delegate";
import { DelegatePanel } from "@/components/delegates/DelegatePanel";
import { SpeakingQueue } from "./SpeakingQueue";
import { CommitteePanel } from "./CommitteePanel";

interface CommitteeTabsProps {
  activeTab: CommitteeTab;
  onTabChange: (tab: CommitteeTab) => void;
  delegate: Delegate;
  committee: CommitteeInfo;
  queue: Delegate[];
  currentSpeaker: Delegate;
  availableDelegates: Delegate[];
  onRemoveFromQueue: (delegateId: string) => void;
  onAddSelectedToQueue: () => void;
  onAddDelegate: (delegate: Delegate) => void;
  onAction: (label: string) => void;
  configuration: CommitteeConfiguration;
  onConfigurationChange: (configuration: CommitteeConfiguration) => void;
}

export function CommitteeTabs({
  activeTab,
  onTabChange,
  delegate,
  committee,
  queue,
  currentSpeaker,
  availableDelegates,
  onRemoveFromQueue,
  onAddSelectedToQueue,
  onAddDelegate,
  onAction,
  configuration,
  onConfigurationChange,
}: CommitteeTabsProps) {
  const tabs = [
    { id: "delegate" as const, label: "Delegate", icon: UserRound },
    { id: "queue" as const, label: "Queue", icon: ListMusic },
    { id: "committee" as const, label: "Committee", icon: Landmark },
  ];

  return (
    <aside className="committee-sidebar">
      <div className="panel-tabs" role="tablist" aria-label="Committee information">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={activeTab === id ? "active" : ""}
            key={id}
            onClick={() => onTabChange(id)}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="panel-content" role="tabpanel">
        {activeTab === "delegate" ? <DelegatePanel delegate={delegate} /> : null}
        {activeTab === "queue" ? (
          <SpeakingQueue
            queue={queue}
            currentSpeaker={currentSpeaker}
            onRemove={onRemoveFromQueue}
            onAdd={onAddSelectedToQueue}
            onAddDelegate={onAddDelegate}
            availableDelegates={availableDelegates}
          />
        ) : null}
        {activeTab === "committee" ? (
          <CommitteePanel
            committee={committee}
            configuration={configuration}
            onConfigurationChange={onConfigurationChange}
            onAction={onAction}
          />
        ) : null}
      </div>
    </aside>
  );
}
