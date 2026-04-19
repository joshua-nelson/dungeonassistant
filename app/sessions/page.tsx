import { SessionHistory } from "./SessionHistory";
import { getActiveCampaignContext } from "@/lib/server/dm";

export default async function SessionsPage() {
  const { supabase, campaign, campaignId } = await getActiveCampaignContext({
    redirectTo: "/campaigns",
  });

  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, session_number, title, status, started_at, ended_at, token_budget_used")
    .eq("campaign_id", campaignId)
    .order("session_number", { ascending: false });

  return (
    <SessionHistory
      campaignName={campaign.name}
      activeSessionId={campaign.current_session_id ?? null}
      sessions={sessions ?? []}
    />
  );
}
