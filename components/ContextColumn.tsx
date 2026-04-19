"use client";

import { useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Panel, PanelBody, PanelHead } from "@/components/ui/panel";
import { Chip } from "@/components/ui/chip";
import { Btn } from "@/components/ui/btn";
import { useSessionStore } from "@/store/session";
import type { RulesResult, SceneContextNote } from "@/types";

export function ContextColumn({ sceneContext }: { sceneContext: SceneContextNote[] }) {
  const phase = useSessionStore((state) => state.phase);

  return (
    <aside
      className="border-l border-line-soft p-[14px_16px] overflow-y-auto flex flex-col gap-[14px] bg-surface-0 scrollbar-dm"
      aria-label="Scene context"
    >
      {phase === "roleplay" && <NpcAgentPanel />}
      <SceneContextPanel notes={sceneContext} />
      {phase !== "roleplay" && <HandoutsPanel />}
      {phase !== "roleplay" && <RulesPanel />}
    </aside>
  );
}

function NpcAgentPanel() {
  return (
    <Panel>
      <PanelHead
        title={<>NPC Agent <span className="text-ink-4 font-mono normal-case text-[10px]">PLANNED</span></>}
      />
      <div className="p-3 text-[12px] text-ink-3 leading-[1.5]">
        NPC agent playback and approval flows are designed, but this panel is not connected to `npc_agents` or audio yet.
      </div>
      <div className="px-3 pb-3 flex gap-[6px]">
        <Btn>View schema</Btn>
        <Btn variant="ghost">Later phase</Btn>
      </div>
    </Panel>
  );
}

function SceneContextPanel({ notes }: { notes: SceneContextNote[] }) {
  return (
    <Panel>
      <PanelHead title="Scene context" count={`${notes.length}`} action={<Chip>Live</Chip>} />
      <PanelBody>
        {notes.length === 0 ? (
          <div className="px-[10px] py-3 rounded-[6px] bg-surface-2 text-ink-3 text-[12px] leading-[1.45]">
            No notes or events have been captured for this session yet.
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`px-[10px] py-2 rounded-[6px] bg-surface-2 text-ink-1 text-[12px] leading-[1.45] border-l-2 ${
                note.pinned ? "border-l-[var(--accent)]" : "border-l-[var(--line)]"
              }`}
            >
              <div className="text-ink-3 text-[10.5px] font-mono mb-[3px]">{note.label}</div>
              <div className="whitespace-pre-wrap">{note.body}</div>
            </div>
          ))
        )}
      </PanelBody>
    </Panel>
  );
}

function HandoutsPanel() {
  return (
    <Panel>
      <PanelHead title="Handouts" count="0 ready" action={<Chip>Phase 5</Chip>} />
      <PanelBody>
        <div className="px-[10px] py-3 rounded-[6px] bg-surface-2 text-ink-3 text-[12px] leading-[1.45]">
          Handout reveal and image workflows are still planned. The schema supports `handouts`, but the UI is not wired yet.
        </div>
      </PanelBody>
    </Panel>
  );
}

function RulesPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RulesResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError(null);
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const response = await fetch(`/api/rules/search?q=${encodeURIComponent(trimmed)}`);
        const payload = (await response.json()) as { results?: RulesResult[]; error?: string };

        if (!response.ok) {
          throw new Error(payload.error || "Rules search failed");
        }

        setResults(payload.results ?? []);
      } catch (err) {
        setResults([]);
        setError(err instanceof Error ? err.message : "Rules search failed");
      }
    });
  }

  return (
    <Panel>
      <PanelHead title="Rules · SRD 5.1" count={`${results.length} results`} />
      <PanelBody>
        <form onSubmit={handleSearch} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 h-[30px] px-[10px] bg-surface-2 border border-line-soft rounded-[6px] text-ink-2">
            <Search size={12} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SRD rules"
              className="flex-1 bg-transparent border-0 outline-none text-ink-0 text-[12px] font-[inherit]"
              aria-label="Search rules"
            />
            <kbd className="font-mono text-[10.5px] text-ink-3 px-[5px] py-[2px] border border-line rounded-[4px] bg-surface-0">
              ↵
            </kbd>
          </div>
        </form>

        {error && (
          <div className="px-[10px] py-2 rounded-[6px] bg-[oklch(0.66_0.15_20_/_0.08)] border border-[oklch(0.66_0.15_20_/_0.25)] text-bad text-[11.5px]">
            {error}
          </div>
        )}

        {!error && !isPending && query.trim() && results.length === 0 && (
          <div className="px-[10px] py-2 rounded-[6px] bg-surface-2 text-ink-3 text-[11.5px]">
            No matching SRD passages found.
          </div>
        )}

        {isPending && (
          <div className="px-[10px] py-2 rounded-[6px] bg-surface-2 text-ink-3 text-[11.5px]">
            Searching rules…
          </div>
        )}

        {results.map((result) => (
          <div
            key={`${result.source}-${result.title}`}
            className="px-[10px] py-2 rounded-[6px] bg-surface-2"
          >
            <div className="text-ink-0 text-[12px] font-medium flex justify-between gap-2">
              {result.title}
              <span className="text-ink-3 font-mono text-[10.5px] shrink-0">{result.source}</span>
            </div>
            <div className="text-ink-2 text-[11.5px] mt-1 leading-[1.5]">{result.body}</div>
          </div>
        ))}
      </PanelBody>
    </Panel>
  );
}
