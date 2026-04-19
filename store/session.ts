"use client";

import { create } from "zustand";
import {
  type Phase,
  type SuggestMode,
  type ProactivityLevel,
  type Participant,
  type EncounterData,
} from "@/types";

interface InitSessionPayload {
  campaignId: string;
  campaignName: string;
  sessionId: string;
  sessionNumber: number;
  sessionTitle: string | null;
  sessionStatus: "active" | "ended";
  sessionPhase: Phase;
  elapsedSeconds: number;
  tokenBudgetUsed: number;
}

interface SessionState {
  // Campaign
  campaignId: string | null;
  campaignName: string;

  // Session
  sessionId: string | null;
  sessionStatus: "active" | "ended" | null;
  sessionNumber: number;
  sessionTitle: string | null;
  tokenBudgetUsed: number;

  // UI state
  phase: Phase;
  suggestMode: SuggestMode;
  proactivityLevel: ProactivityLevel;
  tweaksOpen: boolean;
  sessionSeconds: number;
  dismissedSuggestions: Set<string>;

  // Encounter
  encounter: EncounterData | null;
  setEncounter: (e: EncounterData | null) => void;
  patchEncounter: (patch: Partial<Omit<EncounterData, "participants">>) => void;
  patchParticipant: (id: string, patch: Partial<Participant>) => void;
  reorderParticipants: (ordered: Participant[]) => void;

  // Actions
  initSession: (payload: InitSessionPayload) => void;
  setPhase: (phase: Phase) => void;
  setSuggestMode: (mode: SuggestMode) => void;
  setProactivityLevel: (level: ProactivityLevel) => void;
  setTweaksOpen: (open: boolean) => void;
  toggleTweaks: () => void;
  tickTimer: () => void;
  dismissSuggestion: (id: string) => void;
  addTokens: (count: number) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  campaignId: null,
  campaignName: "",

  sessionId: null,
  sessionStatus: null,
  sessionNumber: 0,
  sessionTitle: null,
  tokenBudgetUsed: 0,

  phase: "exploration",
  suggestMode: "default",
  proactivityLevel: 2,
  tweaksOpen: false,
  sessionSeconds: 0,
  dismissedSuggestions: new Set(),

  encounter: null,
  setEncounter: (encounter) => set({ encounter }),
  patchEncounter: (patch) =>
    set((s) =>
      s.encounter ? { encounter: { ...s.encounter, ...patch } } : s
    ),
  patchParticipant: (id, patch) =>
    set((s) => {
      if (!s.encounter) return s;
      return {
        encounter: {
          ...s.encounter,
          participants: s.encounter.participants.map((p) =>
            p.id === id ? { ...p, ...patch } : p
          ),
        },
      };
    }),
  reorderParticipants: (ordered) =>
    set((s) =>
      s.encounter ? { encounter: { ...s.encounter, participants: ordered } } : s
    ),

  initSession: (payload) =>
    set({
      campaignId: payload.campaignId,
      campaignName: payload.campaignName,
      sessionId: payload.sessionId,
      sessionStatus: payload.sessionStatus,
      sessionNumber: payload.sessionNumber,
      sessionTitle: payload.sessionTitle,
      tokenBudgetUsed: payload.tokenBudgetUsed,
      phase: payload.sessionPhase,
      sessionSeconds: payload.elapsedSeconds,
    }),

  setPhase: (phase) => set({ phase }),
  setSuggestMode: (suggestMode) => set({ suggestMode }),
  setProactivityLevel: (proactivityLevel) => set({ proactivityLevel }),
  setTweaksOpen: (tweaksOpen) => set({ tweaksOpen }),
  toggleTweaks: () => set((s) => ({ tweaksOpen: !s.tweaksOpen })),

  // Timer only advances during an active session
  tickTimer: () =>
    set((s) =>
      s.sessionStatus === "active"
        ? { sessionSeconds: s.sessionSeconds + 1 }
        : s
    ),

  dismissSuggestion: (id) =>
    set((s) => ({
      dismissedSuggestions: new Set([...s.dismissedSuggestions, id]),
    })),

  addTokens: (count) =>
    set((s) => ({ tokenBudgetUsed: s.tokenBudgetUsed + count })),
}));
