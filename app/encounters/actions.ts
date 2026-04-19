"use server";

import type { EncounterData, Participant } from "@/types";
import { getOwnedSessionContext } from "@/lib/server/dm";

export async function startEncounter(
  sessionId: string,
  setupParticipants: Array<{
    character_id?: string;
    name: string;
    initiative: number;
    hp_current: number;
    hp_max: number;
    ac: number;
    type: "pc" | "npc" | "monster";
    cr?: string;
  }>
): Promise<EncounterData> {
  const { supabase } = await getOwnedSessionContext<{ id: string; campaign_id: string }>(
    sessionId,
    "id, campaign_id"
  );

  // Sort by initiative descending, stable (preserve order on ties)
  const sorted = [...setupParticipants].sort((a, b) => b.initiative - a.initiative);

  const participants: Participant[] = sorted.map((p) => ({
    id: crypto.randomUUID(),
    character_id: p.character_id,
    name: p.name,
    initiative: p.initiative,
    hp_current: p.hp_current,
    hp_max: p.hp_max,
    ac: p.ac,
    conditions: [],
    type: p.type,
    cr: p.cr,
    concentration: false,
    notes: "",
  }));

  const { data, error } = await supabase
    .from("encounters")
    .insert({
      session_id: sessionId,
      status: "active",
      round: 1,
      active_turn_idx: 0,
      participants,
    })
    .select("id, round, active_turn_idx, participants")
    .single();

  if (error || !data) throw new Error("Failed to start encounter");

  return {
    id: data.id,
    status: "active",
    round: data.round,
    active_turn_idx: data.active_turn_idx,
    participants: data.participants as Participant[],
  };
}

export async function persistEncounter(
  encounterId: string,
  sessionId: string,
  state: Pick<EncounterData, "round" | "active_turn_idx" | "participants">
): Promise<void> {
  const { supabase } = await getOwnedSessionContext<{ id: string; campaign_id: string }>(
    sessionId,
    "id, campaign_id"
  );

  const { error } = await supabase
    .from("encounters")
    .update({
      round: state.round,
      active_turn_idx: state.active_turn_idx,
      participants: state.participants,
    })
    .eq("id", encounterId);

  if (error) throw new Error("Failed to save encounter");
}

export async function endEncounter(
  encounterId: string,
  sessionId: string
): Promise<void> {
  const { supabase } = await getOwnedSessionContext<{ id: string; campaign_id: string }>(
    sessionId,
    "id, campaign_id"
  );

  const { error } = await supabase
    .from("encounters")
    .update({ status: "ended", ended_at: new Date().toISOString() })
    .eq("id", encounterId);

  if (error) throw new Error("Failed to end encounter");
}
