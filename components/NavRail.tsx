"use client";

import Link from "next/link";
import { useTransition } from "react";
import {
  Activity,
  PencilLine,
  CheckSquare,
  Grid2x2,
  Users,
  Map,
  Globe,
  BookOpen,
  StopCircle,
} from "lucide-react";
import { useSessionStore } from "@/store/session";
import { endSession } from "@/app/sessions/actions";
import { PROACTIVITY_LABELS, PROACTIVITY_BUDGETS } from "@/lib/constants";
import type { ProactivityLevel } from "@/types";

const campaignItems = [
  { icon: Users, label: "Party", href: "/characters" },
  { icon: Map, label: "Locations", href: "#" },
  { icon: Globe, label: "Factions", href: "#" },
  { icon: BookOpen, label: "Rules (SRD)", href: "#" },
];

export function NavRail({ sessionId }: { sessionId: string }) {
  const campaignName = useSessionStore((state) => state.campaignName);
  const sessionNumber = useSessionStore((state) => state.sessionNumber);
  const sessionStatus = useSessionStore((state) => state.sessionStatus);
  const proactivityLevel = useSessionStore((state) => state.proactivityLevel);
  const tokenBudgetUsed = useSessionStore((state) => state.tokenBudgetUsed);
  const setProactivityLevel = useSessionStore((state) => state.setProactivityLevel);

  const [ending, startTransition] = useTransition();

  const sessionItems = [
    { icon: Activity, label: "Live", href: "/", badge: "●", active: true },
    {
      icon: PencilLine,
      label: "Notes",
      href: `/sessions/${sessionId}/notes`,
    },
    { icon: CheckSquare, label: "Events", href: "#" },
    { icon: Grid2x2, label: "Handouts", href: "#" },
  ];

  const budgetCap = PROACTIVITY_BUDGETS[proactivityLevel];
  const budgetPct =
    budgetCap > 0 ? Math.min(100, (tokenBudgetUsed / budgetCap) * 100) : 0;
  const budgetLabel = proactivityLevel === 0 ? "—" : `${tokenBudgetUsed.toLocaleString()} / ${budgetCap.toLocaleString()}`;

  return (
    <nav
      className="border-r border-line-soft bg-surface-0 px-[10px] py-[14px] flex flex-col gap-[14px] overflow-hidden min-w-0"
      style={{ gridArea: "nav" }}
      aria-label="Session navigation"
    >
      {/* Campaign card */}
      <div className="p-[10px] rounded-[8px] bg-surface-1 border border-line-soft flex gap-[10px] items-center">
        <CampaignSigil name={campaignName} />
        <div className="flex flex-col min-w-0">
          <span className="text-ink-0 font-semibold text-[12.5px] truncate">
            {campaignName || "Campaign"}
          </span>
          <span className="text-ink-3 text-[11px]">
            Session {sessionNumber}
            {sessionStatus === "active" && (
              <span className="text-ok ml-1">· Live</span>
            )}
          </span>
        </div>
      </div>

      {/* Session nav */}
      <NavSection title="Session" items={sessionItems} />

      {/* Campaign nav */}
      <NavSection title="Campaign" items={campaignItems} />

      <div className="mt-auto flex flex-col gap-[10px]">
        {/* Proactivity slider */}
        <div className="p-[10px] rounded-[8px] bg-surface-1 border border-line-soft">
          <div className="flex justify-between items-center mb-2">
            <span className="text-ink-2 text-[11px] uppercase tracking-[0.06em]">
              Proactivity
            </span>
            <span className="text-accent font-semibold text-[11px] font-mono">
              {proactivityLevel} · {PROACTIVITY_LABELS[proactivityLevel]}
            </span>
          </div>
          <ProactivitySlider
            level={proactivityLevel}
            onChange={setProactivityLevel}
          />
          <div className="flex justify-between text-ink-4 text-[10px] font-mono px-[2px]">
            <span>silent</span>
            <span>subtle</span>
            <span>active</span>
            <span>assert</span>
          </div>
        </div>

        {/* Token budget indicator */}
        {proactivityLevel > 0 && (
          <div className="px-[10px] py-[8px] rounded-[8px] bg-surface-1 border border-line-soft">
            <div className="flex justify-between items-center mb-[6px]">
              <span className="text-ink-3 text-[10.5px] uppercase tracking-[0.06em]">
                Token budget
              </span>
              <span className="text-ink-3 text-[10.5px] font-mono">
                {budgetLabel}
              </span>
            </div>
            <div className="h-[3px] bg-surface-3 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${budgetPct}%`,
                  background:
                    budgetPct > 80
                      ? "var(--warn)"
                      : "var(--accent)",
                }}
              />
            </div>
          </div>
        )}

        {/* End session */}
        {sessionStatus === "active" && (
          <button
            onClick={() => {
              startTransition(() => endSession(sessionId));
            }}
            disabled={ending}
            className="flex items-center justify-center gap-2 w-full h-8 px-3 rounded-[7px] border border-bad/25 text-bad/70 text-[12px] hover:bg-bad/8 hover:border-bad/40 hover:text-bad transition-colors disabled:opacity-40"
          >
            <StopCircle size={13} />
            {ending ? "Ending…" : "End Session"}
          </button>
        )}
      </div>
    </nav>
  );
}

function ProactivitySlider({
  level,
  onChange,
}: {
  level: ProactivityLevel;
  onChange: (l: ProactivityLevel) => void;
}) {
  const levels = [0, 1, 2, 3] as const;
  const pct = (level / 3) * 100;

  return (
    <div className="relative h-[4px] bg-surface-3 rounded-full mx-[4px] my-[10px]">
      <div
        className="absolute top-0 bottom-0 left-0 rounded-full transition-all"
        style={{ width: `${pct}%`, background: "var(--accent)" }}
      />
      <div className="absolute top-[-3px] left-0 right-0 flex justify-between" aria-hidden>
        {levels.map((l) => (
          <button
            key={l}
            onClick={() => onChange(l)}
            aria-label={`Set proactivity to ${PROACTIVITY_LABELS[l]}`}
            className="w-[10px] h-[10px] rounded-full border border-line cursor-pointer transition-all hover:scale-125"
            style={
              l <= level
                ? {
                    background: "var(--accent)",
                    borderColor: "transparent",
                    boxShadow: "0 0 0 3px oklch(0.74 0.13 52 / 0.18)",
                  }
                : { background: "var(--bg-3)" }
            }
          />
        ))}
      </div>
    </div>
  );
}

function CampaignSigil({ name }: { name: string }) {
  const letter = name.trim().charAt(0).toUpperCase() || "C";
  return (
    <div
      className="w-8 h-8 rounded-[7px] shrink-0 grid place-items-center font-serif text-[18px] border border-line"
      style={{
        color: "oklch(0.85 0.05 30)",
        background:
          "radial-gradient(circle at 30% 30%, oklch(0.55 0.10 30) 0%, transparent 55%), linear-gradient(135deg, oklch(0.26 0.03 270), oklch(0.18 0.02 270))",
      }}
      aria-hidden
    >
      {letter}
    </div>
  );
}

function NavSection({
  title,
  items,
}: {
  title: string;
  items: {
    icon: React.ElementType;
    label: string;
    href: string;
    badge?: string;
    active?: boolean;
  }[];
}) {
  return (
    <div>
      <div className="text-ink-4 text-[10.5px] uppercase tracking-[0.08em] px-2 py-1">
        {title}
      </div>
      <div className="flex flex-col gap-[1px]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-[10px] px-2 py-[6px] rounded-[6px] text-[12.5px] transition-colors ${
                item.active
                  ? "bg-surface-2 text-ink-0"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink-1"
              }`}
            >
              <Icon
                size={14}
                className={`shrink-0 ${item.active ? "text-accent" : "text-ink-3"}`}
                aria-hidden
              />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto text-[10.5px] text-ink-3 font-mono">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
