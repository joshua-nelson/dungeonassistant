"use client";

import { useTransition } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import type { DragEndEvent } from "@dnd-kit/core";
import { endEncounter } from "@/app/encounters/actions";
import { updateSessionPhase } from "@/app/sessions/actions";
import { InitiativeHeader } from "@/components/initiative/InitiativeHeader";
import { InitiativeParticipantList } from "@/components/initiative/InitiativeParticipantList";
import { useQueuedEncounterPersist } from "@/components/initiative/useQueuedEncounterPersist";
import { useSessionStore } from "@/store/session";
import type { EncounterData } from "@/types";

export function ActiveEncounterPanel({
  encounter,
  sessionId,
}: {
  encounter: EncounterData;
  sessionId: string;
}) {
  const setEncounter = useSessionStore((state) => state.setEncounter);
  const setPhase = useSessionStore((state) => state.setPhase);
  const { applyOptimisticUpdate, resetQueue } = useQueuedEncounterPersist(
    encounter.id,
    sessionId
  );
  const [ending, startEndTransition] = useTransition();

  const totalParticipants = encounter.participants.length;

  function nextTurn() {
    applyOptimisticUpdate((current) => {
      if (current.participants.length === 0) {
        return current;
      }

      const nextIdx = (current.active_turn_idx + 1) % current.participants.length;
      const nextRound = nextIdx === 0 ? current.round + 1 : current.round;
      return { ...current, active_turn_idx: nextIdx, round: nextRound };
    });
  }

  function prevTurn() {
    applyOptimisticUpdate((current) => {
      if (current.participants.length === 0) {
        return current;
      }

      const prevIdx =
        (current.active_turn_idx - 1 + current.participants.length) %
        current.participants.length;
      return { ...current, active_turn_idx: prevIdx };
    });
  }

  function handleHpChange(participantId: string, delta: number) {
    applyOptimisticUpdate((current) => ({
      ...current,
      participants: current.participants.map((participant) => {
        if (participant.id !== participantId) {
          return participant;
        }

        const nextHp = Math.max(
          0,
          Math.min(participant.hp_max, participant.hp_current + delta)
        );
        return { ...participant, hp_current: nextHp };
      }),
    }));
  }

  function handleConditionToggle(participantId: string, code: string) {
    applyOptimisticUpdate((current) => ({
      ...current,
      participants: current.participants.map((participant) => {
        if (participant.id !== participantId) {
          return participant;
        }

        const nextConditions = participant.conditions.includes(code)
          ? participant.conditions.filter((condition) => condition !== code)
          : [...participant.conditions, code];

        return { ...participant, conditions: nextConditions };
      }),
    }));
  }

  function handleConcentrationToggle(participantId: string) {
    applyOptimisticUpdate((current) => ({
      ...current,
      participants: current.participants.map((participant) =>
        participant.id === participantId
          ? { ...participant, concentration: !participant.concentration }
          : participant
      ),
    }));
  }

  function handleRemove(participantId: string) {
    const current = useSessionStore.getState().encounter;
    if (!current || current.id !== encounter.id) {
      return;
    }

    const updatedParticipants = current.participants.filter(
      (participant) => participant.id !== participantId
    );

    if (updatedParticipants.length === 0) {
      handleEndEncounter();
      return;
    }

    applyOptimisticUpdate(() => {
      const newIdx = Math.min(
        current.active_turn_idx,
        Math.max(0, updatedParticipants.length - 1)
      );

      return {
        ...current,
        participants: updatedParticipants,
        active_turn_idx: newIdx,
      };
    });
  }

  function handleSetActive(nextIndex: number) {
    applyOptimisticUpdate((current) => ({
      ...current,
      active_turn_idx: nextIndex,
    }));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    applyOptimisticUpdate((current) => {
      const oldIdx = current.participants.findIndex(
        (participant) => participant.id === active.id
      );
      const newIdx = current.participants.findIndex(
        (participant) => participant.id === over.id
      );

      if (oldIdx < 0 || newIdx < 0) {
        return current;
      }

      const reordered = arrayMove(current.participants, oldIdx, newIdx);
      const activeParticipantId = current.participants[current.active_turn_idx]?.id;
      const nextActiveIdx = activeParticipantId
        ? reordered.findIndex((participant) => participant.id === activeParticipantId)
        : 0;

      return {
        ...current,
        participants: reordered,
        active_turn_idx: nextActiveIdx,
      };
    });
  }

  function handleEndEncounter() {
    resetQueue();
    startEndTransition(async () => {
      await endEncounter(encounter.id, sessionId);
      await updateSessionPhase(sessionId, "exploration");
      setEncounter(null);
      setPhase("exploration");
    });
  }

  return (
    <aside
      className="flex flex-col border-r border-line-soft bg-surface-0 min-h-0"
      aria-label="Initiative order"
    >
      <InitiativeHeader
        round={encounter.round}
        activeTurnLabel={encounter.active_turn_idx + 1}
        total={totalParticipants}
        onPrevTurn={prevTurn}
        onNextTurn={nextTurn}
      />

      <InitiativeParticipantList
        participants={encounter.participants}
        activeTurnIndex={encounter.active_turn_idx}
        onDragEnd={handleDragEnd}
        onHpChange={handleHpChange}
        onConditionToggle={handleConditionToggle}
        onConcentrationToggle={handleConcentrationToggle}
        onRemove={handleRemove}
        onSetActive={handleSetActive}
      />

      <div className="px-3 py-2 border-t border-line-soft shrink-0">
        <button
          type="button"
          onClick={handleEndEncounter}
          disabled={ending}
          className="w-full h-7 rounded-[6px] border border-line-soft text-ink-3 text-[11.5px] hover:border-bad/30 hover:text-bad transition-colors disabled:opacity-40"
        >
          {ending ? "Ending…" : "End Encounter"}
        </button>
      </div>
    </aside>
  );
}
