import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

function fail(message: string, redirectTo?: string): never {
  if (redirectTo) {
    redirect(redirectTo);
  }

  throw new Error(message);
}

export async function getAuthedContext() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user, cookieStore };
}

export async function getActiveCampaignContext(options?: { redirectTo?: string }) {
  const { supabase, user, cookieStore } = await getAuthedContext();
  const campaignId = cookieStore.get("active_campaign_id")?.value;

  if (!campaignId) {
    fail("Active campaign not found", options?.redirectTo ?? "/campaigns");
  }

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, dm_user_id, current_session_id, name")
    .eq("id", campaignId)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) {
    fail("Campaign not found", options?.redirectTo ?? "/campaigns");
  }

  return { supabase, user, cookieStore, campaign, campaignId };
}

export async function getOwnedSessionContext<T extends { campaign_id: string }>(
  sessionId: string,
  select: string,
  options?: { redirectTo?: string }
) {
  const { supabase, user } = await getAuthedContext();

  const { data } = await supabase
    .from("sessions")
    .select(select)
    .eq("id", sessionId)
    .single();

  const session = data as T | null;
  if (!session) {
    fail("Session not found", options?.redirectTo);
  }

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) {
    fail("Not authorized", options?.redirectTo);
  }

  return { supabase, user, session };
}
