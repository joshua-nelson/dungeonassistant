"use client";

import { Search } from "lucide-react";
import { useSessionStore } from "@/store/session";
import { formatTime } from "@/lib/utils";
import { useEffect } from "react";

export function Topbar() {
  const { sessionSeconds, sessionStatus, campaignName, tickTimer } =
    useSessionStore();

  useEffect(() => {
    const id = setInterval(tickTimer, 1000);
    return () => clearInterval(id);
  }, [tickTimer]);

  const isLive = sessionStatus === "active";

  return (
    <header
      className="border-b border-line-soft bg-surface-0 grid items-center"
      style={{
        gridArea: "topbar",
        gridTemplateColumns: "220px minmax(0,1fr) auto",
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-[10px] px-[14px] text-ink-0 font-semibold tracking-tight">
        <BrandMark />
        <span className="text-[13px]">DM Copilot</span>
        {campaignName && (
          <span className="text-ink-3 font-normal text-[11px] ml-[6px] truncate">
            / {campaignName}
          </span>
        )}
      </div>

      {/* Command bar */}
      <div className="flex items-center gap-[10px] px-3 min-w-0">
        <div
          className="flex-1 flex items-center gap-2 h-8 px-[10px] bg-surface-1 border border-line-soft rounded-[8px] text-ink-2 min-w-0 cursor-text hover:bg-surface-2 hover:border-line transition-colors"
          role="button"
          tabIndex={0}
          aria-label="Open command bar"
        >
          <Search size={13} aria-hidden />
          <span className="text-ink-3 text-xs flex-1 truncate">
            Ask anything — rules, prior sessions, NPCs, locations…
          </span>
          <kbd className="font-mono text-[10.5px] text-ink-3 px-[5px] py-[2px] border border-line rounded-[4px] bg-surface-0 shrink-0">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right pills */}
      <div className="flex items-center gap-2 px-3 justify-end">
        {isLive ? (
          <span className="inline-flex items-center gap-[6px] h-6 px-2 rounded-full border border-line-soft text-ink-2 text-[11px] whitespace-nowrap">
            <RecDot />
            Recording · {formatTime(sessionSeconds)}
          </span>
        ) : sessionStatus === "ended" ? (
          <span className="inline-flex items-center gap-[6px] h-6 px-2 rounded-full border border-line-soft text-ink-3 text-[11px] whitespace-nowrap">
            Session ended
          </span>
        ) : null}
        <div
          className="w-6 h-6 rounded-full border border-line shrink-0"
          style={{
            background:
              "linear-gradient(140deg, oklch(0.45 0.08 30), oklch(0.3 0.04 280))",
          }}
          title="DM"
          role="img"
          aria-label="DM avatar"
        />
      </div>
    </header>
  );
}

function BrandMark() {
  return (
    <div
      className="w-5 h-5 rounded-[5px] shrink-0"
      style={{
        background:
          "conic-gradient(from 210deg, var(--accent) 0deg, oklch(0.55 0.14 30) 140deg, oklch(0.35 0.06 280) 260deg, var(--accent) 360deg)",
        boxShadow: "0 0 0 1px oklch(1 0 0 / 0.08) inset",
      }}
      aria-hidden
    />
  );
}

function RecDot() {
  return (
    <span
      className="w-[6px] h-[6px] rounded-full shrink-0 animate-pulse-bad"
      style={{
        background: "var(--bad)",
        boxShadow: "0 0 0 3px oklch(0.66 0.15 20 / 0.18)",
      }}
      aria-hidden
    />
  );
}
