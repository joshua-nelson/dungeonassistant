import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { SessionScreen } from "@/components/SessionScreen";
import type { SceneContextNote, TranscriptSegment } from "@/types";

export default async function Home() {
  const cookieStore = await cookies();
  const campaignId = cookieStore.get("active_campaign_id")?.value;
  if (!campaignId) redirect("/campaigns");

  const supabase = createClient(cookieStore);

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("name, current_session_id")
    .eq("id", campaignId)
    .single();

  if (!campaign) redirect("/campaigns");

  // No active session — go to session history to start one
  if (!campaign.current_session_id) redirect("/sessions");

  const [{ data: characters }, { data: session }] = await Promise.all([
    supabase
      .from("characters")
      .select(
        "id, name, class, level, hp_current, hp_max, ac, initiative_bonus, portrait_hue, conditions, is_npc"
      )
      .eq("campaign_id", campaignId)
      .eq("is_npc", false)
      .order("name"),
    supabase
      .from("sessions")
      .select(
        "id, session_number, title, status, started_at, phase, token_budget_used, notes"
      )
      .eq("id", campaign.current_session_id)
      .single(),
  ]);

  // Current session missing or ended — redirect to history
  if (!session || session.status === "ended") redirect("/sessions");

  // Load the latest encounter for this session (null if combat hasn't started)
  const { data: encounter } = await supabase
    .from("encounters")
    .select("id, status, round, active_turn_idx, ended_at, participants")
    .eq("session_id", session.id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const [{ data: transcriptSegments }, { data: recentEvents }] = await Promise.all([
    supabase
      .from("transcript_segments")
      .select("id, speaker_label, text, started_at, annotations")
      .eq("session_id", session.id)
      .order("started_at", { ascending: false })
      .limit(40),
    supabase
      .from("events")
      .select("id, type, summary, session_ts")
      .eq("session_id", session.id)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  const sceneContext: SceneContextNote[] = [];
  if (session.notes?.trim()) {
    sceneContext.push({
      id: "session-notes",
      label: "LIVE NOTES",
      body: session.notes.trim(),
      pinned: true,
    });
  }

  for (const event of recentEvents ?? []) {
    sceneContext.push({
      id: event.id,
      label: event.session_ts ? `EVENT · ${Math.floor(event.session_ts / 60)}m` : "EVENT",
      body: event.summary,
    });
  }

  return (
    <SessionScreen
      campaignId={campaignId}
      campaignName={campaign.name}
      characters={characters ?? []}
      session={session}
      encounter={
        encounter
          ? {
              id: encounter.id,
              status: encounter.status as "active" | "ended",
              round: encounter.round,
              active_turn_idx: encounter.active_turn_idx,
              ended_at: encounter.ended_at,
              participants: encounter.participants as import("@/types").Participant[],
            }
          : null
      }
      transcriptSegments={((transcriptSegments ?? []) as TranscriptSegment[]).slice().reverse()}
      sceneContext={sceneContext}
    />
  );
}
