"use client";

import type { CommitteeInfo } from "@/types/committee";
import type { Delegate } from "@/types/delegate";
import { Chairperson } from "./Chairperson";
import { CentralDisplay } from "./CentralDisplay";
import { HorseshoeTable } from "./HorseshoeTable";

interface ChamberProps {
  delegates: Delegate[];
  selectedDelegate: Delegate;
  committee: CommitteeInfo;
  chairState: "listening" | "announcing";
  announcement: string;
  onSelectDelegate: (delegate: Delegate) => void;
  onAnnounce: () => void;
}

export function Chamber({
  delegates,
  selectedDelegate,
  committee,
  chairState,
  announcement,
  onSelectDelegate,
  onAnnounce,
}: ChamberProps) {
  return (
    <section className="chamber-stage" aria-label="Diplomatic chamber">
      <Chairperson state={chairState} announcement={announcement} onAnnounce={onAnnounce} />
      <CentralDisplay committee={committee} />
      <HorseshoeTable
        delegates={delegates}
        selectedDelegate={selectedDelegate}
        onSelectDelegate={onSelectDelegate}
      />
    </section>
  );
}
