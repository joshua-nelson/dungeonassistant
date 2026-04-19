"use client";

import { useTransition } from "react";
import { useSessionStore } from "@/store/session";
import { updateSessionPhase } from "@/app/sessions/actions";
import { type Phase } from "@/types";

const phases: { value: Phase; label: string }[] = [
  { value: "exploration", label: "Exploration" },
  { value: "roleplay", label: "Roleplay" },
  { value: "combat", label: "Combat" },
];

export function PhaseSwitch() {
  const phase = useSessionStore((state) => state.phase);
  const sessionId = useSessionStore((state) => state.sessionId);
  const setPhase = useSessionStore((state) => state.setPhase);
  const [saving, startTransition] = useTransition();

  function handlePhaseChange(nextPhase: Phase) {
    if (nextPhase === phase) return;
    setPhase(nextPhase);

    if (!sessionId) return;

    startTransition(async () => {
      try {
        await updateSessionPhase(sessionId, nextPhase);
      } catch {
        setPhase(phase);
      }
    });
  }

  return (
    <div
      className="inline-flex p-[3px] rounded-[8px] bg-surface-1 border border-line-soft shrink-0"
      role="tablist"
      aria-label="Phase layout"
    >
      {phases.map((p) => (
        <button
          key={p.value}
          type="button"
          role="tab"
          aria-selected={phase === p.value}
          aria-busy={saving && phase === p.value}
          onClick={() => handlePhaseChange(p.value)}
          className={`px-[11px] py-[5px] rounded-[6px] text-[12px] flex items-center gap-[6px] transition-colors ${
            phase === p.value
              ? "bg-surface-3 text-ink-0 shadow-[0_1px_0_oklch(1_0_0_/_0.03)_inset]"
              : "text-ink-2 hover:text-ink-0"
          }`}
        >
          <span
            className="w-[6px] h-[6px] rounded-full shrink-0"
            style={{ background: phase === p.value ? "var(--accent)" : "var(--ink-4)" }}
            aria-hidden
          />
          {p.label}
        </button>
      ))}
    </div>
  );
}
