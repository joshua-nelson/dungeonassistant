"use client";

import { SkipBack, SkipForward } from "lucide-react";

export function InitiativeHeader({
  round,
  activeTurnLabel,
  total,
  onPrevTurn,
  onNextTurn,
}: {
  round: number;
  activeTurnLabel: number;
  total: number;
  onPrevTurn: () => void;
  onNextTurn: () => void;
}) {
  return (
    <div className="px-[14px] py-[10px] border-b border-line-soft shrink-0">
      <div className="flex items-center justify-between mb-[8px]">
        <span className="text-ink-0 text-[13px] font-medium">Initiative</span>
        <span className="text-ink-3 text-[11px] font-mono">
          Rnd {round} · {activeTurnLabel}/{total}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevTurn}
          title="Previous turn"
          className="flex-1 h-7 rounded-[6px] bg-surface-2 border border-line text-ink-2 text-[11px] flex items-center justify-center gap-1 hover:bg-surface-3 hover:text-ink-1 transition-colors"
        >
          <SkipBack size={12} /> Prev
        </button>
        <button
          type="button"
          onClick={onNextTurn}
          title="Next turn"
          className="flex-1 h-7 rounded-[6px] bg-accent/10 border border-accent/25 text-accent text-[11px] flex items-center justify-center gap-1 hover:bg-accent/20 transition-colors font-medium"
        >
          Next <SkipForward size={12} />
        </button>
      </div>
    </div>
  );
}
