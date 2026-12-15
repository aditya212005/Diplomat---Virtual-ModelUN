"use client";

import type { CSSProperties } from "react";
import type { Delegate } from "@/types/delegate";
import { DelegateSeat } from "./DelegateSeat";

interface HorseshoeTableProps {
  delegates: Delegate[];
  selectedDelegate: Delegate;
  onSelectDelegate: (delegate: Delegate) => void;
}

export function HorseshoeTable({ delegates, selectedDelegate, onSelectDelegate }: HorseshoeTableProps) {
  const total = delegates.length;
  const sideCount = total <= 8 ? Math.ceil(total / 3) : Math.ceil(total / 3);
  const bottomCount = Math.max(1, total - sideCount * 2);
  const seatPositions = delegates.map((_, index): CSSProperties => {
    if (index < sideCount) {
      return { left: "4%", top: `${18 + (index / Math.max(1, sideCount - 1)) * 64}%` };
    }
    if (index < sideCount + bottomCount) {
      const bottomIndex = index - sideCount;
      return {
        left: `${20 + (bottomIndex / Math.max(1, bottomCount - 1)) * 60}%`,
        top: "82%",
      };
    }
    const rightIndex = index - sideCount - bottomCount;
    return {
      left: "96%",
      top: `${18 + (rightIndex / Math.max(1, sideCount - 1)) * 64}%`,
    };
  });

  return (
    <div
      className={`horseshoe-assembly ${delegates.length > 20 ? "dense" : delegates.length > 12 ? "medium" : ""}`}
      aria-label="Horseshoe diplomatic chamber"
    >
      <div className="table-border table-left" />
      <div className="table-border table-bottom" />
      <div className="table-border table-right" />
      {delegates.map((delegate, index) => (
        <DelegateSeat
          key={delegate.id}
          delegate={delegate}
          selected={delegate.id === selectedDelegate.id}
          onSelect={onSelectDelegate}
          position={{
            left: String(seatPositions[index].left),
            top: String(seatPositions[index].top),
          }}
        />
      ))}
    </div>
  );
}
