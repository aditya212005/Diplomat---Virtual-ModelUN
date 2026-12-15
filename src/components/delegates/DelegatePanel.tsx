import type { Delegate } from "@/types/delegate";
import { DelegateProfile } from "./DelegateProfile";
import { DelegateVideo } from "./DelegateVideo";

export function DelegatePanel({ delegate }: { delegate: Delegate }) {
  return (
    <div className="delegate-panel">
      <DelegateProfile delegate={delegate} />
      <DelegateVideo delegate={delegate} />
    </div>
  );
}
