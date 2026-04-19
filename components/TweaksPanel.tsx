"use client";

import { Settings } from "lucide-react";
import { useSessionStore } from "@/store/session";
import { type Phase, type SuggestMode } from "@/types";

const phaseOptions: { value: Phase; label: string }[] = [
  { value: "exploration", label: "Explore" },
  { value: "roleplay", label: "Roleplay" },
  { value: "combat", label: "Combat" },
];

const suggestOptions: { value: SuggestMode; label: string }[] = [
  { value: "subtle", label: "Subtle" },
  { value: "default", label: "Default" },
  { value: "assertive", label: "Assertive" },
];

export function TweaksPanel() {
  const tweaksOpen = useSessionStore((state) => state.tweaksOpen);
  const toggleTweaks = useSessionStore((state) => state.toggleTweaks);
  const setTweaksOpen = useSessionStore((state) => state.setTweaksOpen);
  const phase = useSessionStore((state) => state.phase);
  const setPhase = useSessionStore((state) => state.setPhase);
  const suggestMode = useSessionStore((state) => state.suggestMode);
  const setSuggestMode = useSessionStore((state) => state.setSuggestMode);

  return (
    <>
      {/* FAB */}
      <button
        type="button"
        onClick={toggleTweaks}
        title="Open tweaks panel"
        aria-label="Open tweaks panel"
        aria-expanded={tweaksOpen}
        aria-controls="tweaks-panel"
        className="fixed right-5 bottom-[80px] z-[99] w-9 h-9 rounded-[10px] bg-surface-2 border border-line text-ink-2 grid place-items-center hover:text-accent hover:border-accent-line transition-colors"
      >
        <Settings size={14} aria-hidden />
      </button>

      {/* Panel */}
      {tweaksOpen && (
        <aside
          id="tweaks-panel"
          className="fixed right-5 bottom-[126px] z-[100] w-[260px] bg-surface-1 border border-line rounded-[10px] p-3"
          style={{ boxShadow: "var(--shadow-pop)" }}
          aria-label="Display tweaks"
        >
          <div className="flex justify-between items-center mb-[10px]">
            <span className="text-ink-0 text-[12px] font-semibold uppercase tracking-[0.06em]">
              Tweaks
            </span>
            <button
              type="button"
              onClick={() => setTweaksOpen(false)}
              aria-label="Close tweaks panel"
              className="text-[11px] text-ink-3 px-[7px] py-[3px] border border-line-soft rounded-[5px] hover:text-ink-0 hover:bg-surface-2 hover:border-line transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Phase layout */}
          <div className="mb-3">
            <div className="text-ink-3 text-[10.5px] uppercase tracking-[0.06em] mb-[5px] font-mono">
              Phase Layout
            </div>
            <SegControl
              options={phaseOptions}
              value={phase}
              onChange={(v) => setPhase(v as Phase)}
            />
          </div>

          {/* Suggestion style */}
          <div className="mb-3">
            <div className="text-ink-3 text-[10.5px] uppercase tracking-[0.06em] mb-[5px] font-mono">
              Suggestion Style
            </div>
            <SegControl
              options={suggestOptions}
              value={suggestMode}
              onChange={(v) => setSuggestMode(v as SuggestMode)}
            />
          </div>

          <p className="text-ink-3 text-[11px] leading-[1.4] pt-1 border-t border-line-soft">
            Switch the panel layout or see how memory callbacks surface at each proactivity
            intensity. Try Roleplay + Assertive together.
          </p>
        </aside>
      )}
    </>
  );
}

function SegControl({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div
      className="flex p-[3px] rounded-[6px] bg-surface-2 border border-line-soft"
      role="group"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 px-[6px] py-[5px] text-[11px] rounded-[4px] transition-colors ${
            value === opt.value
              ? "bg-surface-3 text-ink-0"
              : "text-ink-2 hover:text-ink-1"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
