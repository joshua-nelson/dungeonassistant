"use client";

import { useState, useRef, useTransition } from "react";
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
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  SkipForward,
  SkipBack,
  Plus,
  Swords,
  X,
  Check,
  Zap,
} from "lucide-react";
import { useSessionStore } from "@/store/session";
import { updateSessionPhase } from "@/app/sessions/actions";
import { startEncounter, persistEncounter, endEncounter } from "@/app/encounters/actions";
import type { Participant, EncounterData } from "@/types";
import type { LiveCharacter } from "@/components/SessionScreen";

const CONDITIONS = [
  { code: "BLD", label: "Blinded" },
  { code: "CHR", label: "Charmed" },
  { code: "DEF", label: "Deafened" },
  { code: "FRT", label: "Frightened" },
  { code: "GRP", label: "Grappled" },
  { code: "INC", label: "Incapacitated" },
  { code: "INV", label: "Invisible" },
  { code: "PAR", label: "Paralyzed" },
  { code: "PSN", label: "Poisoned" },
  { code: "PRN", label: "Prone" },
  { code: "RST", label: "Restrained" },
  { code: "STN", label: "Stunned" },
  { code: "UNC", label: "Unconscious" },
] as const;

// ── Setup form (before encounter starts) ──────────────────────────────────

interface SetupRow {
  key: string;
  character_id?: string;
  name: string;
  initiative: number | "";
  hp_current: number;
  hp_max: number;
  ac: number;
  type: "pc" | "npc" | "monster";
  cr: string;
}

function buildSetupRows(chars: LiveCharacter[]): SetupRow[] {
  return chars.map((c) => ({
    key: c.id,
    character_id: c.id,
    name: c.name,
    initiative: "",
    hp_current: c.hp_current,
    hp_max: c.hp_max,
    ac: c.ac,
    type: "pc" as const,
    cr: "",
  }));
}

function StartEncounterView({
  sessionId,
  partyCharacters,
}: {
  sessionId: string;
  partyCharacters: LiveCharacter[];
}) {
  const { setEncounter } = useSessionStore();
  const [rows, setRows] = useState<SetupRow[]>(() => buildSetupRows(partyCharacters));
  const [starting, startTransition] = useTransition();

  function updateRow(key: string, patch: Partial<SetupRow>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function addMonster() {
    setRows((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        name: "",
        initiative: "",
        hp_current: 10,
        hp_max: 10,
        ac: 10,
        type: "monster",
        cr: "",
      },
    ]);
  }

  function removeRow(key: string) {
    setRows((prev) => prev.filter((r) => r.key !== key));
  }

  function handleBegin() {
    const valid = rows.filter((r) => r.name.trim());
    if (valid.length === 0) return;
    startTransition(async () => {
      const encounter = await startEncounter(
        sessionId,
        valid.map((r) => ({
          character_id: r.character_id,
          name: r.name.trim(),
          initiative: r.initiative === "" ? 0 : Number(r.initiative),
          hp_current: r.hp_current,
          hp_max: r.hp_max,
          ac: r.ac,
          type: r.type,
          cr: r.cr || undefined,
        }))
      );
      setEncounter(encounter);
    });
  }

  return (
    <aside
      className="flex flex-col border-r border-line-soft bg-surface-0 min-h-0 overflow-y-auto"
      aria-label="Start encounter"
    >
      <div className="px-[14px] py-3 border-b border-line-soft flex items-center gap-2">
        <Swords size={14} className="text-accent shrink-0" />
        <span className="text-ink-0 text-[13px] font-medium">New Encounter</span>
      </div>

      <div className="flex flex-col gap-0 flex-1">
        {/* Header row */}
        <div
          className="px-[14px] py-[6px] text-ink-4 text-[10px] font-mono uppercase tracking-wide border-b border-line-soft"
          style={{ display: "grid", gridTemplateColumns: "1fr 36px 36px 24px" }}
        >
          <span>Name</span>
          <span className="text-center">Init</span>
          <span className="text-center">HP</span>
          <span />
        </div>

        {rows.map((row) => (
          <div
            key={row.key}
            className="px-[14px] py-[8px] border-b border-line-soft"
            style={{ display: "grid", gridTemplateColumns: "1fr 36px 36px 24px", gap: "4px", alignItems: "center" }}
          >
            {row.type === "pc" ? (
              <span className="text-ink-0 text-[12.5px] truncate">{row.name}</span>
            ) : (
              <input
                value={row.name}
                onChange={(e) => updateRow(row.key, { name: e.target.value })}
                placeholder="Monster name"
                className="bg-surface-2 border border-line-soft rounded-[4px] px-[6px] py-[3px] text-[11.5px] text-ink-0 placeholder:text-ink-4 focus:outline-none focus:border-line w-full"
              />
            )}
            <input
              type="number"
              value={row.initiative}
              onChange={(e) =>
                updateRow(row.key, {
                  initiative: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
              placeholder="—"
              className="bg-surface-2 border border-line-soft rounded-[4px] px-[4px] py-[3px] text-[11.5px] text-ink-0 text-center placeholder:text-ink-4 focus:outline-none focus:border-line w-full font-mono"
            />
            <input
              type="number"
              value={row.hp_max}
              onChange={(e) => {
                const v = Number(e.target.value);
                updateRow(row.key, { hp_max: v, hp_current: v });
              }}
              className="bg-surface-2 border border-line-soft rounded-[4px] px-[4px] py-[3px] text-[11.5px] text-ink-0 text-center focus:outline-none focus:border-line w-full font-mono"
            />
            <button
              type="button"
              onClick={() => removeRow(row.key)}
              className="text-ink-4 hover:text-bad transition-colors"
              aria-label={`Remove ${row.name}`}
            >
              <X size={12} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addMonster}
          className="flex items-center gap-2 px-[14px] py-[8px] text-ink-3 text-[12px] hover:text-ink-1 hover:bg-surface-1 transition-colors border-b border-line-soft"
        >
          <Plus size={12} />
          Add monster
        </button>
      </div>

      <div className="p-3 border-t border-line-soft">
        <button
          type="button"
          onClick={handleBegin}
          disabled={starting || rows.filter((r) => r.name.trim()).length === 0}
          className="w-full flex items-center justify-center gap-2 h-8 rounded-[7px] bg-accent/10 border border-accent/30 text-accent text-[12.5px] font-medium hover:bg-accent/20 transition-colors disabled:opacity-40"
        >
          <Swords size={13} />
          {starting ? "Starting…" : "Begin Combat"}
        </button>
      </div>
    </aside>
  );
}

// ── Active encounter panel ─────────────────────────────────────────────────

function ActiveEncounterView({
  encounter,
  sessionId,
}: {
  encounter: EncounterData;
  sessionId: string;
}) {
  const { patchEncounter, patchParticipant, reorderParticipants, setEncounter, setPhase } =
    useSessionStore();
  const [ending, startEndTransition] = useTransition();

  const { participants, round, active_turn_idx } = encounter;
  const total = participants.length;

  function persist(next: EncounterData) {
    persistEncounter(encounter.id, sessionId, next).catch(console.error);
  }

  function nextTurn() {
    if (total === 0) return;
    const nextIdx = (active_turn_idx + 1) % total;
    const nextRound = nextIdx === 0 ? round + 1 : round;
    const patch = { active_turn_idx: nextIdx, round: nextRound };
    patchEncounter(patch);
    persist({ ...encounter, ...patch });
  }

  function prevTurn() {
    if (total === 0) return;
    const prevIdx = (active_turn_idx - 1 + total) % total;
    const patch = { active_turn_idx: prevIdx };
    patchEncounter(patch);
    persist({ ...encounter, ...patch });
  }

  function handleHpChange(id: string, delta: number) {
    const p = participants.find((x) => x.id === id);
    if (!p) return;
    const next = Math.max(0, Math.min(p.hp_max, p.hp_current + delta));
    patchParticipant(id, { hp_current: next });
    const updatedParticipants = participants.map((x) =>
      x.id === id ? { ...x, hp_current: next } : x
    );
    persist({ ...encounter, participants: updatedParticipants });
  }

  function handleConditionToggle(id: string, code: string) {
    const p = participants.find((x) => x.id === id);
    if (!p) return;
    const next = p.conditions.includes(code)
      ? p.conditions.filter((c) => c !== code)
      : [...p.conditions, code];
    patchParticipant(id, { conditions: next });
    const updatedParticipants = participants.map((x) =>
      x.id === id ? { ...x, conditions: next } : x
    );
    persist({ ...encounter, participants: updatedParticipants });
  }

  function handleConcentrationToggle(id: string) {
    const p = participants.find((x) => x.id === id);
    if (!p) return;
    patchParticipant(id, { concentration: !p.concentration });
    const updatedParticipants = participants.map((x) =>
      x.id === id ? { ...x, concentration: !x.concentration } : x
    );
    persist({ ...encounter, participants: updatedParticipants });
  }

  function handleRemove(id: string) {
    const updated = participants.filter((p) => p.id !== id);
    if (updated.length === 0) {
      startEndTransition(async () => {
        await endEncounter(encounter.id, sessionId);
        await updateSessionPhase(sessionId, "exploration");
        setEncounter(null);
        setPhase("exploration");
      });
      return;
    }
    const newIdx = Math.min(active_turn_idx, Math.max(0, updated.length - 1));
    const next = { ...encounter, participants: updated, active_turn_idx: newIdx };
    reorderParticipants(updated);
    patchEncounter({ active_turn_idx: newIdx });
    persist(next);
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = participants.findIndex((p) => p.id === active.id);
    const newIdx = participants.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(participants, oldIdx, newIdx);
    // Keep active_turn_idx pointing at the same participant
    const activePId = participants[active_turn_idx]?.id;
    const newActiveIdx = activePId ? reordered.findIndex((p) => p.id === activePId) : 0;
    reorderParticipants(reordered);
    patchEncounter({ active_turn_idx: newActiveIdx });
    persist({ ...encounter, participants: reordered, active_turn_idx: newActiveIdx });
  }

  function handleEndEncounter() {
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
      {/* Header */}
      <div className="px-[14px] py-[10px] border-b border-line-soft shrink-0">
        <div className="flex items-center justify-between mb-[8px]">
          <span className="text-ink-0 text-[13px] font-medium">Initiative</span>
          <span className="text-ink-3 text-[11px] font-mono">
            Rnd {round} · {active_turn_idx + 1}/{total}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevTurn}
            title="Previous turn"
            className="flex-1 h-7 rounded-[6px] bg-surface-2 border border-line text-ink-2 text-[11px] flex items-center justify-center gap-1 hover:bg-surface-3 hover:text-ink-1 transition-colors"
          >
            <SkipBack size={12} /> Prev
          </button>
          <button
            type="button"
            onClick={nextTurn}
            title="Next turn"
            className="flex-1 h-7 rounded-[6px] bg-accent/10 border border-accent/25 text-accent text-[11px] flex items-center justify-center gap-1 hover:bg-accent/20 transition-colors font-medium"
          >
            Next <SkipForward size={12} />
          </button>
        </div>
      </div>

      {/* Participant list */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={participants.map((p) => p.id)}
            strategy={verticalListSortingStrategy}
          >
            {participants.map((p, idx) => (
              <SortableRow
                key={p.id}
                participant={p}
                isActive={idx === active_turn_idx}
                onHpChange={(delta) => handleHpChange(p.id, delta)}
                onConditionToggle={(code) => handleConditionToggle(p.id, code)}
                onConcentrationToggle={() => handleConcentrationToggle(p.id)}
                onRemove={() => handleRemove(p.id)}
                onSetActive={() => {
                  patchEncounter({ active_turn_idx: idx });
                  persist({ ...encounter, active_turn_idx: idx });
                }}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Footer */}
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

// ── Sortable participant row ───────────────────────────────────────────────

function SortableRow({
  participant: p,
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
    useSortable({ id: p.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hpPct = p.hp_max > 0 ? p.hp_current / p.hp_max : 0;
  const hpColor =
    hpPct <= 0 ? "var(--ink-4)" : hpPct <= 0.25 ? "var(--bad)" : hpPct <= 0.5 ? "var(--warn)" : "var(--ok)";
  const isDowned = p.hp_current <= 0;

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
      {/* Main row */}
      <div
        className="flex items-start gap-[6px] px-[10px] py-[8px] group"
        style={{ paddingLeft: isActive ? "8px" : "10px" }}
      >
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-[2px] text-ink-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
          aria-label="Drag to reorder"
        >
          <GripVertical size={13} />
        </button>

        {/* Initiative */}
        <button
          type="button"
          onClick={onSetActive}
          className={`w-6 text-right font-mono text-[12px] mt-[1px] shrink-0 ${
            isActive ? "text-accent font-semibold" : "text-ink-3 hover:text-ink-1"
          }`}
          title="Set as active turn"
        >
          {p.initiative}
        </button>

        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-[5px] flex-wrap">
            <span className="text-ink-0 text-[12.5px] font-medium truncate">{p.name}</span>
            <TypeBadge type={p.type} cr={p.cr} />
            {p.concentration && (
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

          {/* HP bar */}
          <div className="flex items-center gap-[6px] mt-[4px]">
            <div className="flex-1 h-[3px] bg-surface-3 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${hpPct * 100}%`, background: hpColor }}
              />
            </div>
            <span className="text-ink-2 text-[10.5px] font-mono whitespace-nowrap">
              {p.hp_current}/{p.hp_max}
            </span>
          </div>

          {/* HP adjustment */}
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
            <span className="text-ink-4 text-[10px] ml-1">AC {p.ac}</span>

            <button
              type="button"
              onClick={() => setShowConditions((v) => !v)}
              className={`ml-auto h-5 px-[5px] rounded-[4px] text-[10px] border transition-colors ${
                p.conditions.length > 0
                  ? "bg-warn/10 border-warn/25 text-warn"
                  : "bg-surface-2 border-line text-ink-3 hover:text-ink-1"
              }`}
              title="Toggle conditions"
            >
              {p.conditions.length > 0 ? p.conditions.join(" ") : "cond."}
            </button>

            {!p.concentration && (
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

          {/* Inline HP input — visible once a mode is opened (hpRef focused) */}
          <div className={`flex items-center gap-[4px] mt-[4px] ${hpInput === "" ? "" : ""}`}>
            <input
              ref={hpRef}
              type="number"
              min={0}
              value={hpInput}
              onChange={(e) =>
                setHpInput(e.target.value === "" ? "" : Math.abs(Number(e.target.value)))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") applyHp();
                if (e.key === "Escape") setHpInput("");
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

        {/* Remove */}
        <button
          type="button"
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 mt-[2px] text-ink-4 hover:text-bad transition-all shrink-0"
          aria-label={`Remove ${p.name}`}
        >
          <X size={12} />
        </button>
      </div>

      {/* Condition picker */}
      {showConditions && (
        <div className="px-[10px] pb-[8px] flex flex-wrap gap-[3px]">
          {CONDITIONS.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => onConditionToggle(c.code)}
              className={`text-[9.5px] px-[5px] py-[2px] rounded-[3px] border font-mono transition-colors ${
                p.conditions.includes(c.code)
                  ? "bg-warn/15 border-warn/30 text-warn"
                  : "bg-surface-2 border-line text-ink-3 hover:text-ink-1"
              }`}
              title={c.label}
            >
              {c.code}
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

// ── Public export ──────────────────────────────────────────────────────────

export function InitiativePanel({
  sessionId,
  partyCharacters,
}: {
  sessionId: string;
  partyCharacters: LiveCharacter[];
}) {
  const { encounter } = useSessionStore();

  if (!encounter) {
    return (
      <StartEncounterView sessionId={sessionId} partyCharacters={partyCharacters} />
    );
  }

  return <ActiveEncounterView encounter={encounter} sessionId={sessionId} />;
}
