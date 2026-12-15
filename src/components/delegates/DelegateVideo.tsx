import { VideoOff } from "lucide-react";
import type { Delegate } from "@/types/delegate";

export function DelegateVideo({ delegate }: { delegate: Delegate }) {
  return (
    <div className="delegate-video" aria-label={`Camera placeholder for ${delegate.countryName}`}>
      <div className="video-placeholder">
        <VideoOff size={22} />
        <span>Camera off</span>
        <small>Live video placeholder</small>
      </div>
    </div>
  );
}
