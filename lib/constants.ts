import type { ProactivityLevel } from "@/types";

export const PROACTIVITY_LABELS: Record<ProactivityLevel, string> = {
  0: "Silent",
  1: "Subtle",
  2: "Active",
  3: "Assertive",
};

// Max proactive (ambient) tokens per session at each level.
// Reactive (DM-triggered) work is always uncapped.
export const PROACTIVITY_BUDGETS: Record<ProactivityLevel, number> = {
  0: 0,
  1: 20_000,
  2: 50_000,
  3: 150_000,
};
