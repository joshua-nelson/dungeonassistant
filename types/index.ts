export type Phase = "exploration" | "roleplay" | "combat";
export type ProactivityLevel = 0 | 1 | 2 | 3;

export interface Participant {
  id: string;
  character_id?: string;
  name: string;
  initiative: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  conditions: string[];
  type: "pc" | "npc" | "monster";
  cr?: string;
  concentration: boolean;
  notes: string;
}

export interface EncounterData {
  id: string;
  status: "active" | "ended";
  round: number;
  active_turn_idx: number;
  ended_at?: string | null;
  participants: Participant[];
}

export interface Session {
  id: string;
  campaign_id: string;
  session_number: number;
  title: string | null;
  status: "active" | "ended";
  started_at: string;
  ended_at: string | null;
  notes: string | null;
  phase: Phase;
  token_budget_used: number;
  summary_json: Record<string, unknown> | null;
}

export interface LiveCharacter {
  id: string;
  name: string;
  class: string;
  level: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  initiative_bonus: number;
  portrait_hue: number;
  conditions: string[];
  is_npc: boolean;
}

export interface LiveSessionRecord {
  id: string;
  session_number: number;
  title: string | null;
  status: "active" | "ended";
  started_at: string;
  phase: Phase;
  token_budget_used: number;
  notes: string | null;
}

export interface Campaign {
  id: string;
  name: string;
  description: string | null;
  system: string;
  created_at: string;
  dm_user_id: string;
}
export type SuggestMode = "subtle" | "default" | "assertive";

export interface Player {
  id: string;
  name: string;
  class: string;
  level: number;
  ac: number;
  hp: number;
  maxHp: number;
  conditions: Condition[];
  portraitHue: number; // oklch hue for portrait gradient
  speakerColor: string; // speaker swatch color hue
}

export interface Condition {
  code: string;
  label: string;
  severity: "neutral" | "warn" | "bad";
}

export interface InitiativeEntry {
  id: string;
  initiative: number;
  name: string;
  type: "pc" | "monster";
  cr?: string;
  hp: number;
  maxHp: number;
  meta?: string;
  isActive?: boolean;
  isDowned?: boolean;
}

export interface Utterance {
  id: string;
  speaker: string;
  speakerClass: string; // CSS class for the swatch: sw-dm, sw-elara, etc.
  timestamp: string;
  text: string;
  italicText?: string; // DM narrative aside
  flags?: Flag[];
}

export interface Flag {
  type: "foreshadow" | "decision" | "loot" | "info";
  label: string;
}

export interface Suggestion {
  id: string;
  type: "callback" | "continuity" | "hint";
  chipLabel: string;
  chipStyle?: "accent" | "warn" | "info";
  title: string;
  body: string;
  meta?: string;
  metaCount?: string;
  actions: SuggestAction[];
}

export interface SuggestAction {
  label: string;
  variant: "default" | "ghost";
}

export interface ContextNote {
  id: string;
  label: string;
  body: string;
  pinned?: boolean;
}

export interface Handout {
  id: string;
  thumbLabel: string;
  name: string;
  meta: string;
}

export interface RulesResult {
  title: string;
  source: string;
  body: string;
}

export interface TranscriptAnnotation {
  type?: string;
  label?: string;
}

export interface TranscriptSegment {
  id: string;
  speaker_label: string | null;
  text: string;
  started_at: string;
  annotations: TranscriptAnnotation[];
}

export interface SceneContextNote {
  id: string;
  label: string;
  body: string;
  pinned?: boolean;
}

export interface NpcAgent {
  name: string;
  role: string;
  portrait: string; // single character for the sigil
  proposedReply: string;
  facts: { text: string; secret?: boolean }[];
}
