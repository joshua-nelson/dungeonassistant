"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  getActiveCampaignContext,
  getOwnedSessionContext,
} from "@/lib/server/dm";

export async function startSession(): Promise<void> {
  const { supabase, campaign, campaignId } = await getActiveCampaignContext({
    redirectTo: "/campaigns",
  });

  if (campaign.current_session_id) {
    // Session already running — go to it
    redirect("/");
  }

  const { count } = await supabase
    .from("sessions")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaignId);

  const sessionNumber = (count ?? 0) + 1;

  const { data: session, error } = await supabase
    .from("sessions")
    .insert({
      campaign_id: campaignId,
      session_number: sessionNumber,
      status: "active",
      started_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !session) throw new Error("Failed to start session");

  await supabase
    .from("campaigns")
    .update({ current_session_id: session.id })
    .eq("id", campaignId);

  revalidatePath("/");
  revalidatePath("/sessions");
  redirect("/");
}

export async function endSession(sessionId: string): Promise<void> {
  const { supabase, campaign, campaignId } = await getActiveCampaignContext({
    redirectTo: "/campaigns",
  });

  if (campaign.current_session_id !== sessionId) {
    throw new Error("Not the active session");
  }

  await Promise.all([
    supabase
      .from("sessions")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", sessionId),
    supabase
      .from("campaigns")
      .update({ current_session_id: null })
      .eq("id", campaignId),
  ]);

  revalidatePath("/");
  revalidatePath("/sessions");
  redirect("/sessions");
}

export async function updateSessionNotes(
  sessionId: string,
  notes: string
): Promise<void> {
  const { supabase } = await getOwnedSessionContext<{ campaign_id: string }>(
    sessionId,
    "campaign_id"
  );

  const { error } = await supabase
    .from("sessions")
    .update({ notes })
    .eq("id", sessionId);

  if (error) throw new Error("Failed to save notes");
  revalidatePath(`/sessions/${sessionId}/notes`);
}

export async function updateSessionTitle(
  sessionId: string,
  title: string
): Promise<void> {
  const { supabase } = await getOwnedSessionContext<{ campaign_id: string }>(
    sessionId,
    "campaign_id"
  );

  await supabase
    .from("sessions")
    .update({ title: title.trim() || null })
    .eq("id", sessionId);

  revalidatePath("/sessions");
  revalidatePath("/");
}

export async function updateSessionPhase(
  sessionId: string,
  phase: "exploration" | "roleplay" | "combat"
): Promise<void> {
  const { supabase } = await getOwnedSessionContext<{ campaign_id: string }>(
    sessionId,
    "campaign_id"
  );

  const { error } = await supabase
    .from("sessions")
    .update({ phase })
    .eq("id", sessionId);

  if (error) throw new Error("Failed to update session phase");

  revalidatePath("/");
  revalidatePath("/sessions");
}
