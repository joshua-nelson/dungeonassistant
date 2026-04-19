"use client";

import { useEffect } from "react";
import { useSessionStore } from "@/store/session";
import { Topbar } from "@/components/Topbar";
import { NavRail } from "@/components/NavRail";
import { PhaseSwitch } from "@/components/PhaseSwitch";
import { InitiativePanel } from "@/components/InitiativePanel";
import { Transcript } from "@/components/Transcript";
import { ContextColumn } from "@/components/ContextColumn";
import { StatusStrip } from "@/components/StatusStrip";
import { TweaksPanel } from "@/components/TweaksPanel";
import type { Phase, EncounterData, SceneContextNote, TranscriptSegment } from "@/types";

export interface LiveCharacter {
  id: string;
  name: string;
  class: string;
  level: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  initiative_bonus: number;
  portrait_hue: number;
  conditions: string[];
  is_npc: boolean;
}

export interface SessionData {
  id: string;
  session_number: number;
  title: string | null;
  status: "active" | "ended";
  started_at: string;
  phase: Phase;
  token_budget_used: number;
  notes: string | null;
}

export function SessionScreen({
  campaignId,
  campaignName,
  characters,
  session,
  encounter,
  transcriptSegments,
  sceneContext,
}: {
  campaignId: string;
  campaignName: string;
  characters: LiveCharacter[];
  session: SessionData;
  encounter: EncounterData | null;
  transcriptSegments: TranscriptSegment[];
  sceneContext: SceneContextNote[];
}) {
  const { phase, initSession, setEncounter } = useSessionStore();

  useEffect(() => {
    const elapsedSeconds = Math.floor(
      (Date.now() - new Date(session.started_at).getTime()) / 1000
    );
    initSession({
      campaignId,
      campaignName,
      sessionId: session.id,
      sessionNumber: session.session_number,
      sessionTitle: session.title,
      sessionStatus: session.status,
      sessionPhase: session.phase,
      elapsedSeconds,
      tokenBudgetUsed: session.token_budget_used,
    });
    setEncounter(encounter);
  // Re-init only when the session identity changes (e.g. page refresh mid-session)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id]);

  const mainBodyCols =
    phase === "combat"
      ? "280px minmax(0,1fr) 280px"
      : phase === "roleplay"
        ? "minmax(0,1fr) 340px"
        : "minmax(0,1fr) 320px";

  return (
    <div
      className="h-screen w-screen bg-surface-0 text-ink-1 overflow-hidden"
      style={{
        display: "grid",
        gridTemplateColumns: "220px minmax(0,1fr)",
        gridTemplateRows: "48px 1fr 56px",
        gridTemplateAreas: '"topbar topbar" "nav main" "status status"',
      }}
    >
      <Topbar />
      <NavRail sessionId={session.id} />

      {/* Main */}
      <main
        className="bg-surface-0 overflow-hidden"
        style={{
          gridArea: "main",
          display: "grid",
          gridTemplateRows: "auto 1fr",
        }}
      >
        {/* Scene header */}
        <div className="flex items-center justify-between px-6 py-[14px] pb-[10px] border-b border-line-soft gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="m-0 font-serif text-[22px] font-normal text-ink-0 tracking-tight truncate">
              {session.title ?? `Session ${session.session_number}`}
            </h1>
          </div>
          <PhaseSwitch />
        </div>

        {/* Body grid — columns change per phase */}
        <div
          className="min-h-0 overflow-hidden"
          style={{
            display: "grid",
            gridTemplateColumns: mainBodyCols,
          }}
        >
          {phase === "combat" && (
            <InitiativePanel sessionId={session.id} partyCharacters={characters} />
          )}
          <Transcript segments={transcriptSegments} />
          <ContextColumn sceneContext={sceneContext} />
        </div>
      </main>

      <StatusStrip characters={characters} />
      <TweaksPanel />
    </div>
  );
}
