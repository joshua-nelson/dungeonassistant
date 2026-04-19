"use client";

import { ActiveEncounterPanel } from "@/components/initiative/ActiveEncounterPanel";
import { StartEncounterPanel } from "@/components/initiative/StartEncounterPanel";
import { useSessionStore } from "@/store/session";
import type { LiveCharacter } from "@/types";

export function InitiativePanel({
  sessionId,
  partyCharacters,
}: {
  sessionId: string;
  partyCharacters: LiveCharacter[];
}) {
  const encounter = useSessionStore((state) => state.encounter);

  if (!encounter) {
    return (
      <StartEncounterPanel
        sessionId={sessionId}
        partyCharacters={partyCharacters}
      />
    );
  }

  return <ActiveEncounterPanel encounter={encounter} sessionId={sessionId} />;
}
