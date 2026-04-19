"use client";

import { useState, useTransition } from "react";
import { type Campaign } from "@/types";
import { createCampaign, selectCampaign } from "@/app/campaigns/actions";

const SYSTEMS = [
  { value: "d&d5e", label: "D&D 5e" },
  { value: "pf2e", label: "Pathfinder 2e" },
  { value: "daggerheart", label: "Daggerheart" },
  { value: "other", label: "Other" },
];

function systemLabel(value: string) {
  return SYSTEMS.find((s) => s.value === value)?.label ?? value;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function CampaignList({ campaigns }: { campaigns: Campaign[] }) {
  const [showCreate, setShowCreate] = useState(campaigns.length === 0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [system, setSystem] = useState("d&d5e");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        await createCampaign(name.trim(), description.trim(), system);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create campaign");
      }
    });
  }

  function handleSelect(id: string) {
    startTransition(async () => {
      await selectCampaign(id);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Existing campaigns */}
      {campaigns.length > 0 && (
        <div className="flex flex-col gap-3">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg px-5 py-4"
              style={{ background: "var(--bg-1)", border: "1px solid var(--bg-3)" }}
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-serif text-xl truncate" style={{ color: "var(--ink-0)" }}>
                  {c.name}
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-mono px-2 py-0.5 rounded"
                    style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    {systemLabel(c.system)}
                  </span>
                  <span className="text-xs" style={{ color: "var(--ink-3)" }}>
                    Created {formatDate(c.created_at)}
                  </span>
                </div>
                {c.description && (
                  <span className="text-sm mt-0.5 truncate" style={{ color: "var(--ink-2)" }}>
                    {c.description}
                  </span>
                )}
              </div>
              <button
                onClick={() => handleSelect(c.id)}
                disabled={isPending}
                className="ml-6 shrink-0 rounded px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
                style={{ background: "var(--accent)", color: "var(--bg-0)" }}
              >
                Open
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {campaigns.length === 0 && !showCreate && (
        <div
          className="rounded-lg px-6 py-12 text-center flex flex-col items-center gap-4"
          style={{ background: "var(--bg-1)", border: "1px solid var(--bg-3)" }}
        >
          <p className="text-sm" style={{ color: "var(--ink-2)" }}>
            No campaigns yet. Create your first one to get started.
          </p>
        </div>
      )}

      {/* Create form */}
      {showCreate ? (
        <div
          className="rounded-lg px-6 py-6 flex flex-col gap-4"
          style={{ background: "var(--bg-1)", border: "1px solid var(--accent-line)" }}
        >
          <span className="text-sm font-medium" style={{ color: "var(--ink-0)" }}>
            New campaign
          </span>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
                Name
              </span>
              <input
                type="text"
                required
                placeholder="Curse of Strahd"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded px-3 py-2 text-sm outline-none"
                style={{ background: "var(--bg-2)", color: "var(--ink-0)", border: "1px solid var(--bg-3)" }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
                Description <span style={{ color: "var(--ink-4)" }}>(optional)</span>
              </span>
              <input
                type="text"
                placeholder="Gothic horror in the land of Barovia…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded px-3 py-2 text-sm outline-none"
                style={{ background: "var(--bg-2)", color: "var(--ink-0)", border: "1px solid var(--bg-3)" }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
                System
              </span>
              <select
                value={system}
                onChange={(e) => setSystem(e.target.value)}
                className="rounded px-3 py-2 text-sm outline-none"
                style={{ background: "var(--bg-2)", color: "var(--ink-0)", border: "1px solid var(--bg-3)" }}
              >
                {SYSTEMS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            {error && (
              <p className="text-xs" style={{ color: "var(--bad)" }}>
                {error}
              </p>
            )}

            <div className="flex gap-3 justify-end">
              {campaigns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded px-4 py-2 text-sm"
                  style={{ color: "var(--ink-2)" }}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isPending || !name.trim()}
                className="rounded px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
                style={{ background: "var(--accent)", color: "var(--bg-0)" }}
              >
                {isPending ? "Creating…" : "Create campaign"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          className="self-start rounded px-4 py-2 text-sm font-medium"
          style={{ background: "var(--bg-2)", color: "var(--ink-1)", border: "1px solid var(--bg-3)" }}
        >
          + New campaign
        </button>
      )}
    </div>
  );
}
