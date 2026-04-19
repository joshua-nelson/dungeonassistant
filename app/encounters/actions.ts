"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { EncounterData, Participant } from "@/types";

async function getAuthedSession(sessionId: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: session } = await supabase
    .from("sessions")
    .select("id, campaign_id")
    .eq("id", sessionId)
    .single();
  if (!session) throw new Error("Session not found");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();
  if (!campaign || campaign.dm_user_id !== user.id) throw new Error("Not authorized");

  return { supabase, user, session };
}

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
  const { supabase } = await getAuthedSession(sessionId);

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
  const { supabase } = await getAuthedSession(sessionId);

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
  const { supabase } = await getAuthedSession(sessionId);

  const { error } = await supabase
    .from("encounters")
    .update({ status: "ended", ended_at: new Date().toISOString() })
    .eq("id", encounterId);

  if (error) throw new Error("Failed to end encounter");
}
