"use client";

import Link from "next/link";
import { useTransition } from "react";
import { PencilLine, Clock, Calendar, ChevronRight, Play, Circle } from "lucide-react";
import { startSession } from "./actions";
import { formatDuration, formatSessionDate } from "@/lib/utils";

interface SessionRow {
  id: string;
  session_number: number;
  title: string | null;
  status: "active" | "ended";
  started_at: string;
  ended_at: string | null;
  token_budget_used: number;
}

export function SessionHistory({
  campaignName,
  activeSessionId,
  sessions,
}: {
  campaignName: string;
  activeSessionId: string | null;
  sessions: SessionRow[];
}) {
  const [starting, startTransition] = useTransition();
  const nextNumber = sessions.length + 1;

  return (
    <div className="min-h-screen bg-surface-0 text-ink-1">
      {/* Header */}
      <div className="border-b border-line-soft px-8 py-5 flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <Link
            href="/campaigns"
            className="text-ink-3 text-[12px] hover:text-ink-2 transition-colors"
          >
            Campaigns
          </Link>
          <span className="text-ink-4 text-[12px]">/</span>
          <h1 className="text-ink-0 font-semibold text-[15px]">{campaignName}</h1>
          <span className="text-ink-4 text-[12px]">Sessions</span>
        </div>

        {activeSessionId ? (
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-8 px-3 rounded-[7px] bg-ok/10 border border-ok/30 text-ok text-[12.5px] hover:bg-ok/20 transition-colors"
          >
            <span
              className="w-[6px] h-[6px] rounded-full animate-pulse"
              style={{ background: "var(--ok)" }}
            />
            Resume Session {sessions.find((s) => s.id === activeSessionId)?.session_number}
            <ChevronRight size={13} />
          </Link>
        ) : (
          <form
            action={() => startTransition(() => startSession())}
          >
            <button
              type="submit"
              disabled={starting}
              className="inline-flex items-center gap-2 h-8 px-3 rounded-[7px] bg-accent/10 border border-accent/30 text-accent text-[12.5px] hover:bg-accent/20 transition-colors disabled:opacity-50"
            >
              <Play size={12} />
              {starting ? "Starting…" : `Start Session ${nextNumber}`}
            </button>
          </form>
        )}
      </div>

      {/* Session list */}
      <div className="max-w-2xl mx-auto px-8 py-6">
        {sessions.length === 0 ? (
          <div className="text-center py-16 text-ink-3">
            <p className="text-[14px]">No sessions yet.</p>
            <p className="text-[12px] mt-1">Start your first session to begin.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {sessions.map((s) => (
              <SessionCard key={s.id} session={s} isActive={s.id === activeSessionId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SessionCard({ session, isActive }: { session: SessionRow; isActive: boolean }) {
  return (
    <div
      className={`p-4 rounded-[10px] border flex items-start gap-4 ${
        isActive
          ? "bg-surface-1 border-ok/25"
          : "bg-surface-1 border-line-soft hover:border-line"
      }`}
    >
      {/* Session number */}
      <div className="w-8 h-8 rounded-[7px] bg-surface-2 border border-line flex items-center justify-center font-mono text-[12px] text-ink-2 shrink-0">
        {session.session_number}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-ink-0 text-[13.5px] font-medium">
            {session.title ?? `Session ${session.session_number}`}
          </span>
          {isActive && (
            <span className="inline-flex items-center gap-1 text-ok text-[10.5px] font-mono">
              <Circle size={6} className="fill-ok" /> Live
            </span>
          )}
          {!isActive && session.status === "ended" && (
            <span className="text-ink-4 text-[10.5px] font-mono">Ended</span>
          )}
        </div>

        <div className="flex items-center gap-3 mt-1 text-ink-3 text-[11.5px]">
          <span className="flex items-center gap-1">
            <Calendar size={11} />
            {formatSessionDate(session.started_at)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {formatDuration(session.started_at, session.ended_at)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {isActive ? (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[6px] bg-surface-2 border border-line text-ink-1 text-[12px] hover:bg-surface-3 transition-colors"
          >
            <ChevronRight size={12} />
            Resume
          </Link>
        ) : null}
        <Link
          href={`/sessions/${session.id}/notes`}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[6px] bg-surface-2 border border-line text-ink-2 text-[12px] hover:bg-surface-3 hover:text-ink-1 transition-colors"
        >
          <PencilLine size={12} />
          Notes
        </Link>
      </div>
    </div>
  );
}
