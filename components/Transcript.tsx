"use client";

import type { TranscriptAnnotation, TranscriptSegment } from "@/types";

const speakerSwatches: Record<string, string> = {
  dm: "var(--accent)",
  player: "oklch(0.72 0.1 200)",
  npc: "oklch(0.72 0.1 130)",
};

export function Transcript({ segments }: { segments: TranscriptSegment[] }) {
  return (
    <section
      id="transcript"
      className="p-[18px_24px] overflow-y-auto flex flex-col gap-[14px] scroll-smooth scrollbar-dm"
      aria-label="Live session transcript"
      aria-live="polite"
    >
      <div className="flex items-center gap-[10px] text-ink-3 text-[11px] pb-2 border-b border-dashed border-line-soft">
        <span
          className="w-[7px] h-[7px] rounded-full shrink-0 animate-pulse-bad"
          style={{ background: "var(--bad)", boxShadow: "0 0 0 3px oklch(0.66 0.15 20 / 0.18)" }}
          role="img"
          aria-label="Recording"
        />
        <span className="font-mono">LIVE TRANSCRIPT</span>
        <span className="ml-auto font-mono">
          {segments.length} segment{segments.length === 1 ? "" : "s"}
        </span>
      </div>

      {segments.length === 0 ? (
        <div className="rounded-[10px] border border-line-soft bg-surface-1 px-4 py-5 text-[13px] text-ink-3">
          No transcript segments yet. Once ingestion is wired, this panel will reflect `transcript_segments` in real time.
        </div>
      ) : (
        segments.map((segment) => (
          <Utterance key={segment.id} segment={segment} />
        ))
      )}
    </section>
  );
}

function Utterance({ segment }: { segment: TranscriptSegment }) {
  const speakerLabel = segment.speaker_label?.trim() || "Unknown";
  const swatchColor = speakerSwatches[speakerLabel.toLowerCase()] ?? speakerSwatches.player;
  const annotations = Array.isArray(segment.annotations) ? segment.annotations : [];

  return (
    <div className="grid gap-[14px] group" style={{ gridTemplateColumns: "88px 1fr" }}>
      <div className="flex flex-col gap-[2px] text-ink-2 text-[11.5px]">
        <span className="inline-flex items-center gap-[5px] font-medium text-ink-0">
          <span
            className="w-[7px] h-[7px] rounded-[2px] shrink-0"
            style={{ background: swatchColor }}
            aria-hidden
          />
          {speakerLabel}
        </span>
        <span className="text-ink-4 text-[10.5px] font-mono">
          {formatClockTime(segment.started_at)}
        </span>
      </div>

      <div className="min-w-0">
        <div className="text-ink-1 text-[14px] leading-[1.55] whitespace-pre-wrap">
          {segment.text}
        </div>
        {annotations.length > 0 && (
          <div className="flex gap-[6px] mt-1 flex-wrap">
            {annotations.map((annotation, index) => (
              <AnnotationBadge
                key={`${segment.id}-${annotation.label ?? annotation.type ?? index}`}
                annotation={annotation}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AnnotationBadge({ annotation }: { annotation: TranscriptAnnotation }) {
  const label = annotation.label ?? annotation.type ?? "annotation";
  const kind = annotation.type ?? "info";

  return (
    <span
      className={`text-[10.5px] px-[6px] py-[2px] rounded-[4px] font-mono border ${
        kind === "foreshadow"
          ? "text-warn border-[oklch(0.80_0.13_85_/_0.35)] bg-[oklch(0.80_0.13_85_/_0.08)]"
          : kind === "decision"
            ? "text-info border-[oklch(0.72_0.10_240_/_0.35)] bg-[oklch(0.72_0.10_240_/_0.08)]"
            : "text-ink-2 border-line bg-surface-1"
      }`}
    >
      {label}
    </span>
  );
}

function formatClockTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
