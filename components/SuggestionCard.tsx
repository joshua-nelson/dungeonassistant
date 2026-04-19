"use client";

import { useSessionStore } from "@/store/session";
import { type Suggestion, type SuggestMode } from "@/types";
import { Btn } from "@/components/ui/btn";

const assertiveLines = [
  "Ismark remembers that letter. He paid the Vistani girl three silver and his grandfather\u2019s ring to carry it. He won\u2019t say so unless he trusts you \u2014 but that ring is on Elara\u2019s hand now.",
  "Remind Ismark: the gravedigger said the burial was already done. Watch him flinch, then correct himself \u2014 \u2018the second one, I mean. He won\u2019t stay buried.\u2019",
  "Arrigal leans in and whispers: \u2018Ask me again when these two are gone. And order the mulled wine \u2014 the red one \u2014 if you want to live until morning.\u2019",
];

interface SuggestionCardProps {
  suggestion: Suggestion;
  index?: number;
}

const chipStyles: Record<
  NonNullable<Suggestion["chipStyle"]>,
  { color: string; bg: string; border: string }
> = {
  accent: {
    color: "var(--accent)",
    bg: "var(--accent-soft)",
    border: "var(--accent-line)",
  },
  warn: {
    color: "var(--warn)",
    bg: "oklch(0.80 0.13 85 / 0.12)",
    border: "oklch(0.80 0.13 85 / 0.35)",
  },
  info: {
    color: "var(--info)",
    bg: "oklch(0.72 0.10 240 / 0.12)",
    border: "oklch(0.72 0.10 240 / 0.35)",
  },
};

const dotColors: Record<NonNullable<Suggestion["chipStyle"]>, string> = {
  accent: "var(--accent)",
  warn: "var(--warn)",
  info: "var(--info)",
};

export function SuggestionCard({ suggestion, index = 0 }: SuggestionCardProps) {
  const suggestMode = useSessionStore((state) => state.suggestMode);
  const isDismissed = useSessionStore((state) =>
    state.dismissedSuggestions.has(suggestion.id)
  );
  const dismissSuggestion = useSessionStore((state) => state.dismissSuggestion);

  if (isDismissed) return null;

  const style = chipStyles[suggestion.chipStyle ?? "accent"];
  const dotColor = dotColors[suggestion.chipStyle ?? "accent"];

  return (
    <div
      className={`grid gap-[14px] my-[4px] ${suggestMode === "subtle" ? "suggest-subtle" : ""}`}
      style={{ gridTemplateColumns: "88px 1fr" }}
      data-suggest-mode={suggestMode}
    >
      {/* Chip label */}
      <div className="flex items-start pt-[2px]">
        <span
          className="inline-flex items-center gap-[5px] text-[10.5px] font-mono px-[6px] py-[2px] rounded-[4px]"
          style={{ color: style.color, background: style.bg, border: `1px solid ${style.border}` }}
        >
          {suggestion.chipLabel}
        </span>
      </div>

      {/* Card body */}
      <SuggestCardBody
        suggestion={suggestion}
        mode={suggestMode}
        dotColor={dotColor}
        assertiveLine={assertiveLines[index] ?? assertiveLines[0]}
        onDismiss={() => dismissSuggestion(suggestion.id)}
      />
    </div>
  );
}

function SuggestCardBody({
  suggestion,
  mode,
  dotColor,
  assertiveLine,
  onDismiss,
}: {
  suggestion: Suggestion;
  mode: SuggestMode;
  dotColor: string;
  assertiveLine: string;
  onDismiss: () => void;
}) {
  const isSubtle = mode === "subtle";
  const isAssertive = mode === "assertive";

  return (
    <div
      className={`rounded-[8px] px-3 py-[10px] transition-all ${
        isSubtle
          ? "bg-transparent border-transparent border-l-2 border-l-[var(--accent-line)] rounded-none px-[10px] py-[6px]"
          : isAssertive
            ? "border border-[var(--accent-line)]"
            : "bg-surface-1 border border-line-soft"
      }`}
      style={
        isAssertive
          ? {
              background:
                "linear-gradient(180deg, oklch(0.24 0.015 260), oklch(0.20 0.012 260))",
              boxShadow:
                "0 0 0 1px var(--accent-line), 0 8px 24px -12px oklch(0.74 0.13 52 / 0.35)",
            }
          : {}
      }
    >
      {/* Head */}
      <div className="flex justify-between items-center mb-1 gap-2">
        <div className="text-ink-0 text-[12.5px] font-medium flex items-center gap-[6px]">
          <span
            className="w-[6px] h-[6px] rounded-full shrink-0"
            style={{ background: dotColor }}
            aria-hidden
          />
          {suggestion.title}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-ink-4 text-[11px] hover:text-ink-1 transition-colors"
          aria-label="Dismiss suggestion"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div
        className={`text-ink-1 leading-[1.5] ${isSubtle ? "text-[12px] text-ink-2" : "text-[13px]"}`}
        dangerouslySetInnerHTML={{ __html: suggestion.body }}
      />

      {/* Meta */}
      {suggestion.meta && !isSubtle && (
        <div className="text-ink-3 text-[11px] mt-[6px] flex gap-[10px] items-center">
          <span className="font-mono">{suggestion.meta}</span>
          <span
            className="w-[3px] h-[3px] rounded-full shrink-0"
            style={{ background: "var(--ink-4)" }}
            aria-hidden
          />
          <span>{suggestion.metaCount}</span>
        </div>
      )}

      {/* Assertive proposed dialogue */}
      {isAssertive && (
        <div
          className="mt-2 px-3 py-[10px] rounded-[6px] text-ink-0 font-serif text-[15px] leading-[1.5] italic border-l-2 border-[var(--accent)]"
          style={{ background: "oklch(0.14 0.01 260)" }}
        >
          <span
            className="text-[22px] text-accent mr-[2px]"
            style={{ verticalAlign: "-4px" }}
            aria-hidden
          >
            &ldquo;
          </span>
          {assertiveLine}
          <span
            className="text-[22px] text-accent ml-[2px]"
            style={{ verticalAlign: "-4px" }}
            aria-hidden
          >
            &rdquo;
          </span>
        </div>
      )}

      {/* Actions */}
      {!isSubtle && (
        <div className="flex gap-[6px] mt-2">
          {suggestion.actions.map((action) => (
            <Btn key={action.label} variant={action.variant === "ghost" ? "ghost" : "default"}>
              {action.label}
            </Btn>
          ))}
        </div>
      )}
    </div>
  );
}
