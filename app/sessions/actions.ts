"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

async function getAuthedClient() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user, cookieStore };
}

async function getActiveCampaign() {
  const { supabase, user, cookieStore } = await getAuthedClient();
  const campaignId = cookieStore.get("active_campaign_id")?.value;
  if (!campaignId) redirect("/campaigns");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, dm_user_id, current_session_id, name")
    .eq("id", campaignId)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) redirect("/campaigns");
  return { supabase, user, campaign, campaignId };
}

export async function startSession(): Promise<void> {
  const { supabase, campaign, campaignId } = await getActiveCampaign();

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
  const { supabase, campaign, campaignId } = await getActiveCampaign();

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
  const { supabase, user } = await getAuthedClient();

  // Verify ownership: session → campaign → dm_user_id
  const { data: session } = await supabase
    .from("sessions")
    .select("campaign_id")
    .eq("id", sessionId)
    .single();

  if (!session) throw new Error("Session not found");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) {
    throw new Error("Not authorized");
  }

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
  const { supabase, user } = await getAuthedClient();

  const { data: session } = await supabase
    .from("sessions")
    .select("campaign_id")
    .eq("id", sessionId)
    .single();

  if (!session) throw new Error("Session not found");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) {
    throw new Error("Not authorized");
  }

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
  const { supabase, user } = await getAuthedClient();

  const { data: session } = await supabase
    .from("sessions")
    .select("campaign_id")
    .eq("id", sessionId)
    .single();

  if (!session) throw new Error("Session not found");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) {
    throw new Error("Not authorized");
  }

  const { error } = await supabase
    .from("sessions")
    .update({ phase })
    .eq("id", sessionId);

  if (error) throw new Error("Failed to update session phase");

  revalidatePath("/");
  revalidatePath("/sessions");
}
