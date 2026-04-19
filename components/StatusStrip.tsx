"use client";

import Link from "next/link";
import { Dice6, UserRound, Pause } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { useSessionClock } from "@/lib/useSessionClock";
import type { LiveCharacter } from "@/types";

export function StatusStrip({
  characters,
  startedAt,
  sessionStatus,
}: {
  characters: LiveCharacter[];
  startedAt: string;
  sessionStatus: "active" | "ended";
}) {
  const sessionSeconds = useSessionClock(startedAt, sessionStatus === "active");

  return (
    <footer
      className="bg-surface-1 border-t border-line-soft grid items-center"
      style={{
        gridArea: "status",
        gridTemplateColumns: "220px minmax(0,1fr) auto",
      }}
    >
      {/* Timer */}
      <div
        className="px-[14px] text-ink-3 text-[11px] font-mono border-r border-line-soft h-full flex items-center shrink-0"
        aria-label={`Session timer: ${formatTime(sessionSeconds)}`}
      >
        ● {formatTime(sessionSeconds)}
      </div>

      {/* Players */}
      <div
        className="flex overflow-x-auto px-2 min-w-0"
        role="list"
        aria-label="Party status"
        style={{ scrollbarWidth: "none" }}
      >
        {characters.length === 0 ? (
          <div className="px-4 flex items-center text-xs" style={{ color: "var(--ink-4)" }}>
            No characters yet —{" "}
            <Link href="/characters" className="ml-1 underline" style={{ color: "var(--accent)" }}>
              add party members
            </Link>
          </div>
        ) : (
          characters.map((c) => <PlayerCard key={c.id} character={c} />)
        )}
      </div>

      {/* Quick actions */}
      <div className="flex gap-[6px] px-[14px] border-l border-line-soft h-full items-center shrink-0">
        <QuickBtn title="Roll dice" aria-label="Roll dice">
          <Dice6 size={14} aria-hidden />
        </QuickBtn>
        <QuickBtn title="Add NPC" aria-label="Add NPC">
          <UserRound size={14} aria-hidden />
        </QuickBtn>
        <QuickBtn title="Pause session" aria-label="Pause recording">
          <Pause size={14} aria-hidden />
        </QuickBtn>
      </div>
    </footer>
  );
}

function PlayerCard({ character: c }: { character: LiveCharacter }) {
  const hpPct = c.hp_max > 0 ? c.hp_current / c.hp_max : 0;
  const hpColor = hpPct > 0.5 ? "var(--ok)" : hpPct > 0.25 ? "var(--warn)" : "var(--bad)";
  const rightPct = `${Math.round((1 - hpPct) * 100)}%`;

  return (
    <div
      className="flex items-center gap-[10px] px-[14px] py-2 border-r border-line-soft shrink-0 last:border-r-0"
      style={{ minWidth: "200px" }}
      role="listitem"
    >
      <div
        className="w-[34px] h-[34px] rounded-[7px] shrink-0 grid place-items-center font-serif text-[16px] border border-line"
        style={{
          backgroundImage: `repeating-linear-gradient(135deg, oklch(0.30 0.02 ${c.portrait_hue}) 0 3px, oklch(0.24 0.02 ${c.portrait_hue}) 3px 6px)`,
          color: "oklch(0.85 0.04 30)",
        }}
        aria-hidden
      >
        {c.name[0]}
      </div>

      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex justify-between items-baseline gap-1">
          <span className="text-ink-0 text-[12px] font-medium truncate">
            {c.name} · {c.class} {c.level}
          </span>
          <span className="text-ink-3 text-[10.5px] font-mono shrink-0">AC {c.ac}</span>
        </div>

        <div
          className="h-[4px] rounded-full bg-surface-3 overflow-hidden mt-[5px] relative"
          role="progressbar"
          aria-valuenow={c.hp_current}
          aria-valuemax={c.hp_max}
          aria-label={`${c.name} HP`}
        >
          <div className="absolute inset-0 rounded-full" style={{ background: hpColor, right: rightPct }} />
        </div>

        <div className="flex justify-between items-center mt-1">
          <span className="text-ink-2 text-[10.5px] font-mono">
            {c.hp_current} / {c.hp_max}
          </span>
          <div className="flex gap-[3px]">
            {c.conditions.map((code) => (
              <span
                key={code}
                title={code}
                className="w-[14px] h-[14px] rounded-[3px] grid place-items-center text-[9px] font-mono border text-ink-2 border-line bg-surface-3"
              >
                {code.slice(0, 2)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickBtn({
  children,
  title,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { title: string }) {
  return (
    <button
      type="button"
      title={title}
      className="w-8 h-8 rounded-[6px] grid place-items-center border border-line-soft bg-surface-2 text-ink-2 hover:text-ink-0 hover:bg-surface-3 transition-colors"
      {...rest}
    >
      {children}
    </button>
  );
}
