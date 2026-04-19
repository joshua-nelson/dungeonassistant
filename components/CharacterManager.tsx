"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { createCharacter, updateCharacter, deleteCharacter, type CharacterInput } from "@/app/characters/actions";

type DbCharacter = CharacterInput & { id: string; campaign_id: string };

const ABILITY_KEYS = ["str", "dex", "con", "int", "wis", "cha"] as const;
const ABILITY_LABELS: Record<string, string> = {
  str: "STR", dex: "DEX", con: "CON", int: "INT", wis: "WIS", cha: "CHA",
};

function mod(score: number) {
  const m = Math.floor((score - 10) / 2);
  return m >= 0 ? `+${m}` : `${m}`;
}

const BLANK: CharacterInput = {
  name: "", player_name: "", race: "", class: "", level: 1,
  hp_current: 10, hp_max: 10, ac: 10, initiative_bonus: 0, speed: 30,
  str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10,
  portrait_hue: 220, is_npc: false,
};

function CharacterForm({
  initial,
  onSave,
  onCancel,
  isPending,
  error,
}: {
  initial: CharacterInput;
  onSave: (data: CharacterInput) => void;
  onCancel: () => void;
  isPending: boolean;
  error: string | null;
}) {
  const [form, setForm] = useState<CharacterInput>(initial);

  function set<K extends keyof CharacterInput>(key: K, value: CharacterInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function num(key: keyof CharacterInput, value: string) {
    set(key, (parseInt(value) || 0) as CharacterInput[typeof key]);
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSave(form); }}
      className="flex flex-col gap-5"
    >
      {/* Basic info */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Character name" required>
          <input type="text" required value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Elara Brightshield" className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Player name">
          <input type="text" value={form.player_name}
            onChange={(e) => set("player_name", e.target.value)}
            placeholder="Sarah" className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Race">
          <input type="text" value={form.race}
            onChange={(e) => set("race", e.target.value)}
            placeholder="Half-Elf" className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Class">
          <input type="text" required value={form.class}
            onChange={(e) => set("class", e.target.value)}
            placeholder="Paladin" className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Level">
          <input type="number" min={1} max={20} value={form.level}
            onChange={(e) => num("level", e.target.value)}
            className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Type">
          <select value={form.is_npc ? "npc" : "pc"}
            onChange={(e) => set("is_npc", e.target.value === "npc")}
            className={inputCls} style={inputStyle}>
            <option value="pc">Player Character</option>
            <option value="npc">NPC</option>
          </select>
        </Field>
      </div>

      {/* Combat stats */}
      <div>
        <SectionLabel>Combat stats</SectionLabel>
        <div className="grid grid-cols-5 gap-3">
          <Field label="HP current">
            <input type="number" min={0} value={form.hp_current}
              onChange={(e) => num("hp_current", e.target.value)}
              className={inputCls} style={inputStyle} />
          </Field>
          <Field label="HP max">
            <input type="number" min={1} value={form.hp_max}
              onChange={(e) => num("hp_max", e.target.value)}
              className={inputCls} style={inputStyle} />
          </Field>
          <Field label="AC">
            <input type="number" min={1} value={form.ac}
              onChange={(e) => num("ac", e.target.value)}
              className={inputCls} style={inputStyle} />
          </Field>
          <Field label="Init. bonus">
            <input type="number" value={form.initiative_bonus}
              onChange={(e) => num("initiative_bonus", e.target.value)}
              className={inputCls} style={inputStyle} />
          </Field>
          <Field label="Speed">
            <input type="number" min={0} step={5} value={form.speed}
              onChange={(e) => num("speed", e.target.value)}
              className={inputCls} style={inputStyle} />
          </Field>
        </div>
      </div>

      {/* Ability scores */}
      <div>
        <SectionLabel>Ability scores</SectionLabel>
        <div className="grid grid-cols-6 gap-3">
          {ABILITY_KEYS.map((key) => (
            <div key={key} className="flex flex-col items-center gap-1">
              <span className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
                {ABILITY_LABELS[key]}
              </span>
              <input
                type="number" min={1} max={30}
                value={form[key] as number}
                onChange={(e) => num(key, e.target.value)}
                className={`${inputCls} text-center`} style={inputStyle}
              />
              <span className="text-xs font-mono" style={{ color: "var(--accent)" }}>
                {mod(form[key] as number)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Portrait hue */}
      <Field label={`Portrait colour (hue ${form.portrait_hue})`}>
        <div className="flex items-center gap-3">
          <input
            type="range" min={0} max={359} value={form.portrait_hue}
            onChange={(e) => num("portrait_hue", e.target.value)}
            className="flex-1"
          />
          <div
            className="w-8 h-8 rounded-lg shrink-0 border"
            style={{
              background: `oklch(0.55 0.15 ${form.portrait_hue})`,
              borderColor: "var(--bg-3)",
            }}
          />
        </div>
      </Field>

      {error && <p className="text-xs" style={{ color: "var(--bad)" }}>{error}</p>}

      <div className="flex gap-3 justify-end pt-1">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm rounded" style={{ color: "var(--ink-2)" }}>
          Cancel
        </button>
        <button type="submit" disabled={isPending}
          className="px-4 py-2 text-sm font-medium rounded transition-opacity disabled:opacity-50"
          style={{ background: "var(--accent)", color: "var(--bg-0)" }}>
          {isPending ? "Saving…" : "Save character"}
        </button>
      </div>
    </form>
  );
}

export function CharacterManager({ characters }: { characters: DbCharacter[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(characters.length === 0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCreate(data: CharacterInput) {
    setError(null);
    startTransition(async () => {
      try {
        await createCharacter(data);
        setCreating(false);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save");
      }
    });
  }

  function handleUpdate(id: string, data: CharacterInput) {
    setError(null);
    startTransition(async () => {
      try {
        await updateCharacter(id, data);
        setEditing(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save");
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this character?")) return;
    startTransition(async () => {
      await deleteCharacter(id);
    });
  }

  const pcs = characters.filter((c) => !c.is_npc);
  const npcs = characters.filter((c) => c.is_npc);

  return (
    <div className="flex flex-col gap-6">
      {/* PCs */}
      {pcs.length > 0 && (
        <CharacterGroup label="Player Characters" characters={pcs}
          editing={editing} setEditing={setEditing}
          onUpdate={handleUpdate} onDelete={handleDelete}
          isPending={isPending} error={error} />
      )}

      {/* NPCs */}
      {npcs.length > 0 && (
        <CharacterGroup label="NPCs" characters={npcs}
          editing={editing} setEditing={setEditing}
          onUpdate={handleUpdate} onDelete={handleDelete}
          isPending={isPending} error={error} />
      )}

      {/* Create form */}
      {creating ? (
        <div className="rounded-lg px-6 py-6"
          style={{ background: "var(--bg-1)", border: "1px solid var(--accent-line)" }}>
          <p className="text-sm font-medium mb-4" style={{ color: "var(--ink-0)" }}>
            New character
          </p>
          <CharacterForm initial={BLANK} onSave={handleCreate}
            onCancel={() => setCreating(false)} isPending={isPending} error={error} />
        </div>
      ) : (
        <button onClick={() => setCreating(true)}
          className="self-start flex items-center gap-2 px-4 py-2 text-sm rounded"
          style={{ background: "var(--bg-2)", color: "var(--ink-1)", border: "1px solid var(--bg-3)" }}>
          <Plus size={14} /> Add character
        </button>
      )}
    </div>
  );
}

function CharacterGroup({
  label, characters, editing, setEditing, onUpdate, onDelete, isPending, error,
}: {
  label: string;
  characters: DbCharacter[];
  editing: string | null;
  setEditing: (id: string | null) => void;
  onUpdate: (id: string, data: CharacterInput) => void;
  onDelete: (id: string) => void;
  isPending: boolean;
  error: string | null;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
        {label}
      </p>
      {characters.map((c) => (
        <div key={c.id} className="rounded-lg overflow-hidden"
          style={{ background: "var(--bg-1)", border: "1px solid var(--bg-3)" }}>
          {/* Header row */}
          <div className="flex items-center gap-3 px-5 py-3">
            <div className="w-9 h-9 rounded-lg shrink-0 grid place-items-center font-serif text-lg border"
              style={{
                background: `oklch(0.40 0.10 ${c.portrait_hue})`,
                borderColor: `oklch(0.55 0.15 ${c.portrait_hue} / 0.4)`,
                color: "var(--ink-0)",
              }}>
              {c.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-lg truncate" style={{ color: "var(--ink-0)" }}>
                  {c.name}
                </span>
                {c.player_name && (
                  <span className="text-xs" style={{ color: "var(--ink-3)" }}>
                    ({c.player_name})
                  </span>
                )}
              </div>
              <div className="flex gap-3 text-xs font-mono mt-0.5" style={{ color: "var(--ink-2)" }}>
                <span>{c.race} {c.class} {c.level}</span>
                <span style={{ color: "var(--ok)" }}>HP {c.hp_current}/{c.hp_max}</span>
                <span>AC {c.ac}</span>
                <span>Init {c.initiative_bonus >= 0 ? "+" : ""}{c.initiative_bonus}</span>
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <button onClick={() => setEditing(editing === c.id ? null : c.id)}
                className="w-8 h-8 rounded grid place-items-center transition-colors"
                style={{ color: "var(--ink-3)" }}
                title={editing === c.id ? "Collapse" : "Edit"}>
                {editing === c.id ? <ChevronUp size={14} /> : <Pencil size={14} />}
              </button>
              <button onClick={() => onDelete(c.id)} disabled={isPending}
                className="w-8 h-8 rounded grid place-items-center transition-colors"
                style={{ color: "var(--ink-3)" }} title="Delete">
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Ability score strip */}
          {editing !== c.id && (
            <div className="flex border-t px-5 py-2 gap-4"
              style={{ borderColor: "var(--bg-3)" }}>
              {ABILITY_KEYS.map((key) => (
                <div key={key} className="flex flex-col items-center gap-0.5">
                  <span className="text-[10px] font-mono" style={{ color: "var(--ink-4)" }}>
                    {ABILITY_LABELS[key]}
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--ink-0)" }}>
                    {c[key]}
                  </span>
                  <span className="text-[10px] font-mono" style={{ color: "var(--accent)" }}>
                    {mod(c[key] as number)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Edit form */}
          {editing === c.id && (
            <div className="px-5 pb-5 pt-3 border-t" style={{ borderColor: "var(--bg-3)" }}>
              <CharacterForm
                initial={c}
                onSave={(data) => onUpdate(c.id, data)}
                onCancel={() => setEditing(null)}
                isPending={isPending}
                error={error}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const inputCls = "w-full rounded px-3 py-1.5 text-sm outline-none";
const inputStyle = {
  background: "var(--bg-2)",
  color: "var(--ink-0)",
  border: "1px solid var(--bg-3)",
};

function Field({ label, required, children }: {
  label: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
        {label}{required && " *"}
      </span>
      {children}
    </label>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-mono uppercase tracking-wide mb-2" style={{ color: "var(--ink-3)" }}>
      {children}
    </p>
  );
}
