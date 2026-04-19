import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { SessionHistory } from "./SessionHistory";

export default async function SessionsPage() {
  const cookieStore = await cookies();
  const campaignId = cookieStore.get("active_campaign_id")?.value;
  if (!campaignId) redirect("/campaigns");

  const supabase = createClient(cookieStore);

  const [{ data: campaign }, { data: sessions }] = await Promise.all([
    supabase
      .from("campaigns")
      .select("name, current_session_id")
      .eq("id", campaignId)
      .single(),
    supabase
      .from("sessions")
      .select("id, session_number, title, status, started_at, ended_at, token_budget_used")
      .eq("campaign_id", campaignId)
      .order("session_number", { ascending: false }),
  ]);

  if (!campaign) redirect("/campaigns");

  return (
    <SessionHistory
      campaignName={campaign.name}
      activeSessionId={campaign.current_session_id ?? null}
      sessions={sessions ?? []}
    />
  );
}
