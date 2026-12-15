"use client";

import { Bot, Megaphone } from "lucide-react";

interface ChairpersonProps {
  state: "listening" | "announcing";
  announcement: string;
  onAnnounce: () => void;
}

export function Chairperson({ state, announcement, onAnnounce }: ChairpersonProps) {
  return (
    <section className="chairperson" aria-label="AI Chairperson">
      <div className="chairperson-seal" aria-hidden="true">
        <Bot size={20} />
      </div>
      <div className="chairperson-copy">
        <span>AI Chairperson</span>
        <strong>{state === "announcing" ? "Announcing" : "Listening"}</strong>
      </div>
      <button type="button" className="chairperson-action" onClick={onAnnounce} aria-label="Make mock chairperson announcement">
        <Megaphone size={13} />
      </button>
      <div className="chairperson-announcement" aria-live="polite">
        {announcement}
      </div>
    </section>
  );
}
