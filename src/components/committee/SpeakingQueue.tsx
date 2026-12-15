"use client";

import { Mic, Plus, X } from "lucide-react";
import type { Delegate } from "@/types/delegate";
import { CountryFlag } from "@/components/shared/CountryFlag";

interface SpeakingQueueProps {
  queue: Delegate[];
  currentSpeaker: Delegate;
  onRemove: (delegateId: string) => void;
  onAdd: () => void;
  onAddDelegate: (delegate: Delegate) => void;
  availableDelegates: Delegate[];
}

export function SpeakingQueue({
  queue,
  currentSpeaker,
  onRemove,
  onAdd,
  onAddDelegate,
  availableDelegates,
}: SpeakingQueueProps) {
  return (
    <div className="queue-panel">
      <div className="queue-current">
        <span className="section-label">Now speaking</span>
        <div className="queue-row current">
          <span className="queue-index"><Mic size={12} /></span>
          <CountryFlag flag={currentSpeaker.flag} countryName={currentSpeaker.countryName} size="small" />
          <div>
            <strong>{currentSpeaker.countryName}</strong>
            <small>{currentSpeaker.delegateName}</small>
          </div>
        </div>
      </div>

      <div className="queue-heading">
        <span className="section-label">Waiting to speak</span>
        <button type="button" className="icon-button" onClick={onAdd} aria-label="Add selected delegate to speaking queue">
          <Plus size={15} />
        </button>
      </div>

      {queue.length === 0 ? (
        <div className="empty-state">No delegates in the queue.</div>
      ) : (
        <div className="queue-list">
          {queue.map((delegate, index) => (
            <div className="queue-row" key={delegate.id}>
              <span className="queue-index">{index + 1}</span>
              <CountryFlag flag={delegate.flag} countryName={delegate.countryName} size="small" />
              <div>
                <strong>{delegate.countryName}</strong>
                <small>{delegate.delegateName}</small>
              </div>
              <button type="button" onClick={() => onRemove(delegate.id)} aria-label={`Remove ${delegate.countryName} from queue`}>
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {availableDelegates.length > 0 ? (
        <details className="queue-add">
          <summary>Add another delegate</summary>
          <div className="queue-options">
            {availableDelegates.map((delegate) => (
              <button type="button" key={delegate.id} onClick={() => onAddDelegate(delegate)}>
                <CountryFlag flag={delegate.flag} countryName={delegate.countryName} size="small" />
                <span>{delegate.countryName}</span>
              </button>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}
