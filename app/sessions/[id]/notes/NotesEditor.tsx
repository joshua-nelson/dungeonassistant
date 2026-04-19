"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, Clock } from "lucide-react";
import { updateSessionNotes } from "@/app/sessions/actions";
import { formatSessionDate } from "@/lib/utils";

type SaveState = "saved" | "saving" | "unsaved";

export function NotesEditor({
  sessionId,
  sessionNumber,
  sessionTitle,
  startedAt,
  isActive,
  initialNotes,
}: {
  sessionId: string;
  sessionNumber: number;
  sessionTitle: string | null;
  startedAt: string;
  isActive: boolean;
  initialNotes: string;
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<{ value: string; requestId: number } | null>(null);
  const inFlightRef = useRef(false);
  const latestRequestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  async function flushQueuedSave() {
    if (inFlightRef.current || !pendingSaveRef.current) {
      return;
    }

    const nextSave = pendingSaveRef.current;
    pendingSaveRef.current = null;
    inFlightRef.current = true;
    setSaveState("saving");

    try {
      await updateSessionNotes(sessionId, nextSave.value);

      if (
        !pendingSaveRef.current &&
        nextSave.requestId === latestRequestIdRef.current
      ) {
        setSaveState("saved");
      }
    } catch {
      if (
        !pendingSaveRef.current ||
        nextSave.requestId === latestRequestIdRef.current
      ) {
        setSaveState("unsaved");
      }
    } finally {
      inFlightRef.current = false;

      if (pendingSaveRef.current) {
        setSaveState("saving");
        void flushQueuedSave();
      }
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setNotes(value);
    setSaveState("unsaved");

    latestRequestIdRef.current += 1;
    pendingSaveRef.current = {
      value,
      requestId: latestRequestIdRef.current,
    };

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      void flushQueuedSave();
    }, 1200);
  }

  const displayTitle = sessionTitle ?? `Session ${sessionNumber}`;

  return (
    <div className="min-h-screen bg-surface-0 text-ink-1 flex flex-col">
      {/* Header */}
      <div className="border-b border-line-soft px-6 py-4 flex items-center gap-4 shrink-0">
        <Link
          href="/sessions"
          className="inline-flex items-center gap-1.5 text-ink-3 text-[12px] hover:text-ink-2 transition-colors"
        >
          <ArrowLeft size={13} />
          Sessions
        </Link>

        <div className="flex-1 flex items-baseline gap-3 min-w-0">
          <h1 className="text-ink-0 font-semibold text-[14px]">{displayTitle}</h1>
          {isActive && (
            <span className="text-ok text-[11px] font-mono">● Live</span>
          )}
          <span className="text-ink-3 text-[11.5px] flex items-center gap-1">
            <Clock size={11} />
            {formatSessionDate(startedAt)}
          </span>
        </div>

        <SaveIndicator state={saveState} />
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-6 py-5">
        <label className="text-ink-3 text-[11px] uppercase tracking-[0.06em] mb-3 block">
          Session Notes
        </label>
        <textarea
          value={notes}
          onChange={handleChange}
          placeholder="Write your session notes here — NPCs encountered, decisions made, foreshadowing, loot, cliffhangers…"
          className="flex-1 w-full min-h-[60vh] resize-none bg-surface-1 border border-line-soft rounded-[10px] px-4 py-3 text-[13.5px] text-ink-1 placeholder:text-ink-4 focus:outline-none focus:border-line focus:bg-surface-2 transition-colors font-[var(--font-mono)] leading-relaxed"
          style={{ fontFamily: "var(--font-mono)" }}
          spellCheck
        />
        <p className="text-ink-4 text-[11px] mt-2">
          Auto-saves as you type · Markdown supported
        </p>
      </div>
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === "saving") {
    return (
      <span className="flex items-center gap-1.5 text-ink-3 text-[11.5px]">
        <Loader2 size={12} className="animate-spin" />
        Saving…
      </span>
    );
  }
  if (state === "saved") {
    return (
      <span className="flex items-center gap-1.5 text-ink-3 text-[11.5px]">
        <Check size={12} />
        Saved
      </span>
    );
  }
  return (
    <span className="text-warn text-[11.5px]">Unsaved changes</span>
  );
}
