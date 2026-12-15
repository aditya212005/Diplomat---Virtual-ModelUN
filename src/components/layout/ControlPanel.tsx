"use client";

import { FileText, Gavel, Hand, ListChecks, MessageSquareWarning, Vote } from "lucide-react";

interface ControlPanelProps {
  onAction: (label: string) => void;
}

export function ControlPanel({ onAction }: ControlPanelProps) {
  const controls = [
    { label: "Request to Speak", icon: Hand, tone: "primary" },
    { label: "Point of Information", icon: MessageSquareWarning, tone: "standard" },
    { label: "Point of Order", icon: Gavel, tone: "standard" },
    { label: "Resolutions", icon: FileText, tone: "standard" },
    { label: "Documents", icon: ListChecks, tone: "standard" },
    { label: "Voting", icon: Vote, tone: "standard" },
  ];

  return (
    <aside className="control-strip" aria-label="Committee controls">
      {controls.map(({ label, icon: Icon, tone }) => (
        <button
          type="button"
          key={label}
          className={`control-button ${tone}`}
          onClick={() => onAction(label)}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
    </aside>
  );
}
