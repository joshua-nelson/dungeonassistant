"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Participant } from "@/types";
import { InitiativeParticipantRow } from "@/components/initiative/InitiativeParticipantRow";

export function InitiativeParticipantList({
  participants,
  activeTurnIndex,
  onDragEnd,
  onHpChange,
  onConditionToggle,
  onConcentrationToggle,
  onRemove,
  onSetActive,
}: {
  participants: Participant[];
  activeTurnIndex: number;
  onDragEnd: (event: DragEndEvent) => void;
  onHpChange: (participantId: string, delta: number) => void;
  onConditionToggle: (participantId: string, code: string) => void;
  onConcentrationToggle: (participantId: string) => void;
  onRemove: (participantId: string) => void;
  onSetActive: (nextIndex: number) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <div className="flex-1 overflow-y-auto min-h-0">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={participants.map((participant) => participant.id)}
          strategy={verticalListSortingStrategy}
        >
          {participants.map((participant, index) => (
            <InitiativeParticipantRow
              key={participant.id}
              participant={participant}
              isActive={index === activeTurnIndex}
              onHpChange={(delta) => onHpChange(participant.id, delta)}
              onConditionToggle={(code) => onConditionToggle(participant.id, code)}
              onConcentrationToggle={() => onConcentrationToggle(participant.id)}
              onRemove={() => onRemove(participant.id)}
              onSetActive={() => onSetActive(index)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
