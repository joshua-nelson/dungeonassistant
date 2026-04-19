"use client";

import { useRef, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, X, Zap } from "lucide-react";
import type { Participant } from "@/types";
import { CONDITIONS } from "@/components/initiative/constants";

export function InitiativeParticipantRow({
  participant,
  isActive,
  onHpChange,
  onConditionToggle,
  onConcentrationToggle,
  onRemove,
  onSetActive,
}: {
  participant: Participant;
  isActive: boolean;
  onHpChange: (delta: number) => void;
  onConditionToggle: (code: string) => void;
  onConcentrationToggle: () => void;
  onRemove: () => void;
  onSetActive: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: participant.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hpPct =
    participant.hp_max > 0 ? participant.hp_current / participant.hp_max : 0;
  const hpColor =
    hpPct <= 0
      ? "var(--ink-4)"
      : hpPct <= 0.25
        ? "var(--bad)"
        : hpPct <= 0.5
          ? "var(--warn)"
          : "var(--ok)";
  const isDowned = participant.hp_current <= 0;

  const [showConditions, setShowConditions] = useState(false);
  const [hpInput, setHpInput] = useState<"" | number>("");
  const [hpMode, setHpMode] = useState<"dmg" | "heal">("dmg");
  const hpRef = useRef<HTMLInputElement>(null);

  function openHpEdit(mode: "dmg" | "heal") {
    setHpMode(mode);
    setHpInput("");
    setTimeout(() => hpRef.current?.focus(), 0);
  }

  function applyHp() {
    if (hpInput === "" || hpInput === 0) return;
    onHpChange(hpMode === "dmg" ? -Number(hpInput) : Number(hpInput));
    setHpInput("");
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border-b border-line-soft ${
        isActive ? "bg-accent-soft border-l-2 border-l-[var(--accent)]" : ""
      } ${isDowned ? "opacity-50" : ""}`}
      aria-current={isActive ? "true" : undefined}
    >
      <div
        className="flex items-start gap-[6px] px-[10px] py-[8px] group"
        style={{ paddingLeft: isActive ? "8px" : "10px" }}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-[2px] text-ink-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
          aria-label="Drag to reorder"
        >
          <GripVertical size={13} />
        </button>

        <button
          type="button"
          onClick={onSetActive}
          className={`w-6 text-right font-mono text-[12px] mt-[1px] shrink-0 ${
            isActive ? "text-accent font-semibold" : "text-ink-3 hover:text-ink-1"
          }`}
          title="Set as active turn"
        >
          {participant.initiative}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-[5px] flex-wrap">
            <span className="text-ink-0 text-[12.5px] font-medium truncate">
              {participant.name}
            </span>
            <TypeBadge type={participant.type} cr={participant.cr} />
            {participant.concentration && (
              <button
                type="button"
                onClick={onConcentrationToggle}
                title="Concentrating — click to remove"
                className="text-[9px] px-[4px] py-[1px] rounded-[3px] bg-info/10 border border-info/30 text-info font-mono"
              >
                conc
              </button>
            )}
          </div>

          <div className="flex items-center gap-[6px] mt-[4px]">
            <div className="flex-1 h-[3px] bg-surface-3 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${hpPct * 100}%`, background: hpColor }}
              />
            </div>
            <span className="text-ink-2 text-[10.5px] font-mono whitespace-nowrap">
              {participant.hp_current}/{participant.hp_max}
            </span>
          </div>

          <div className="flex items-center gap-[4px] mt-[5px]">
            <button
              type="button"
              onClick={() => openHpEdit("dmg")}
              className="h-5 px-[6px] rounded-[4px] bg-bad/8 border border-bad/20 text-bad text-[10px] hover:bg-bad/15 transition-colors font-mono"
            >
              Dmg
            </button>
            <button
              type="button"
              onClick={() => openHpEdit("heal")}
              className="h-5 px-[6px] rounded-[4px] bg-ok/8 border border-ok/20 text-ok text-[10px] hover:bg-ok/15 transition-colors font-mono"
            >
              Heal
            </button>
            <span className="text-ink-4 text-[10px] ml-1">AC {participant.ac}</span>

            <button
              type="button"
              onClick={() => setShowConditions((value) => !value)}
              className={`ml-auto h-5 px-[5px] rounded-[4px] text-[10px] border transition-colors ${
                participant.conditions.length > 0
                  ? "bg-warn/10 border-warn/25 text-warn"
                  : "bg-surface-2 border-line text-ink-3 hover:text-ink-1"
              }`}
              title="Toggle conditions"
            >
              {participant.conditions.length > 0
                ? participant.conditions.join(" ")
                : "cond."}
            </button>

            {!participant.concentration && (
              <button
                type="button"
                onClick={onConcentrationToggle}
                title="Mark concentrating"
                className="h-5 px-[4px] rounded-[4px] bg-surface-2 border border-line text-ink-4 hover:text-info text-[10px] transition-colors"
              >
                <Zap size={9} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-[4px] mt-[4px]">
            <input
              ref={hpRef}
              type="number"
              min={0}
              value={hpInput}
              onChange={(event) =>
                setHpInput(
                  event.target.value === "" ? "" : Math.abs(Number(event.target.value))
                )
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") applyHp();
                if (event.key === "Escape") setHpInput("");
              }}
              onBlur={() => {
                if (hpInput !== "") applyHp();
              }}
              placeholder={hpMode === "dmg" ? "deal dmg" : "heal"}
              className={`flex-1 h-5 bg-surface-2 border rounded-[4px] px-[5px] text-[11px] font-mono focus:outline-none transition-colors ${
                hpMode === "dmg"
                  ? "border-bad/30 text-bad focus:border-bad/60 placeholder:text-bad/40"
                  : "border-ok/30 text-ok focus:border-ok/60 placeholder:text-ok/40"
              } ${hpInput === "" ? "hidden" : ""}`}
            />
            {hpInput !== "" && (
              <button
                type="button"
                onClick={applyHp}
                className="h-5 w-5 flex items-center justify-center rounded-[4px] bg-surface-3 border border-line text-ink-1 hover:text-accent transition-colors"
              >
                <Check size={10} />
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 mt-[2px] text-ink-4 hover:text-bad transition-all shrink-0"
          aria-label={`Remove ${participant.name}`}
        >
          <X size={12} />
        </button>
      </div>

      {showConditions && (
        <div className="px-[10px] pb-[8px] flex flex-wrap gap-[3px]">
          {CONDITIONS.map((condition) => (
            <button
              key={condition.code}
              type="button"
              onClick={() => onConditionToggle(condition.code)}
              className={`text-[9.5px] px-[5px] py-[2px] rounded-[3px] border font-mono transition-colors ${
                participant.conditions.includes(condition.code)
                  ? "bg-warn/15 border-warn/30 text-warn"
                  : "bg-surface-2 border-line text-ink-3 hover:text-ink-1"
              }`}
              title={condition.label}
            >
              {condition.code}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TypeBadge({ type, cr }: { type: Participant["type"]; cr?: string }) {
  if (type === "pc") {
    return (
      <span className="text-[9.5px] px-[5px] py-[1px] rounded-[3px] bg-surface-2 text-ink-3 font-mono">
        PC
      </span>
    );
  }

  if (type === "npc") {
    return (
      <span className="text-[9.5px] px-[5px] py-[1px] rounded-[3px] bg-info/8 border border-info/20 text-info font-mono">
        NPC
      </span>
    );
  }

  return (
    <span className="text-[9.5px] px-[5px] py-[1px] rounded-[3px] bg-bad/8 border border-bad/20 text-bad font-mono">
      {cr ? `CR ${cr}` : "MON"}
    </span>
  );
}
