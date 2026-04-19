"use client";

import { useState, useTransition } from "react";
import { Plus, Swords, X } from "lucide-react";
import { startEncounter } from "@/app/encounters/actions";
import { useSessionStore } from "@/store/session";
import type { LiveCharacter } from "@/types";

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

function buildSetupRows(characters: LiveCharacter[]): SetupRow[] {
  return characters.map((character) => ({
    key: character.id,
    character_id: character.id,
    name: character.name,
    initiative: "",
    hp_current: character.hp_current,
    hp_max: character.hp_max,
    ac: character.ac,
    type: "pc" as const,
    cr: "",
  }));
}

export function StartEncounterPanel({
  sessionId,
  partyCharacters,
}: {
  sessionId: string;
  partyCharacters: LiveCharacter[];
}) {
  const setEncounter = useSessionStore((state) => state.setEncounter);
  const [rows, setRows] = useState<SetupRow[]>(() => buildSetupRows(partyCharacters));
  const [starting, startTransition] = useTransition();

  function updateRow(key: string, patch: Partial<SetupRow>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row))
    );
  }

  function addMonster() {
    setRows((current) => [
      ...current,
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
    setRows((current) => current.filter((row) => row.key !== key));
  }

  function handleBegin() {
    const validRows = rows.filter((row) => row.name.trim());
    if (validRows.length === 0) return;

    startTransition(async () => {
      const encounter = await startEncounter(
        sessionId,
        validRows.map((row) => ({
          character_id: row.character_id,
          name: row.name.trim(),
          initiative: row.initiative === "" ? 0 : Number(row.initiative),
          hp_current: row.hp_current,
          hp_max: row.hp_max,
          ac: row.ac,
          type: row.type,
          cr: row.cr || undefined,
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
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 36px 36px 24px",
              gap: "4px",
              alignItems: "center",
            }}
          >
            {row.type === "pc" ? (
              <span className="text-ink-0 text-[12.5px] truncate">{row.name}</span>
            ) : (
              <input
                value={row.name}
                onChange={(event) => updateRow(row.key, { name: event.target.value })}
                placeholder="Monster name"
                className="bg-surface-2 border border-line-soft rounded-[4px] px-[6px] py-[3px] text-[11.5px] text-ink-0 placeholder:text-ink-4 focus:outline-none focus:border-line w-full"
              />
            )}
            <input
              type="number"
              value={row.initiative}
              onChange={(event) =>
                updateRow(row.key, {
                  initiative:
                    event.target.value === "" ? "" : Number(event.target.value),
                })
              }
              placeholder="—"
              className="bg-surface-2 border border-line-soft rounded-[4px] px-[4px] py-[3px] text-[11.5px] text-ink-0 text-center placeholder:text-ink-4 focus:outline-none focus:border-line w-full font-mono"
            />
            <input
              type="number"
              value={row.hp_max}
              onChange={(event) => {
                const nextHp = Number(event.target.value);
                updateRow(row.key, { hp_max: nextHp, hp_current: nextHp });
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
          disabled={starting || rows.filter((row) => row.name.trim()).length === 0}
          className="w-full flex items-center justify-center gap-2 h-8 rounded-[7px] bg-accent/10 border border-accent/30 text-accent text-[12.5px] font-medium hover:bg-accent/20 transition-colors disabled:opacity-40"
        >
          <Swords size={13} />
          {starting ? "Starting…" : "Begin Combat"}
        </button>
      </div>
    </aside>
  );
}
