import { redirect } from "next/navigation";
import { getActiveCampaignContext } from "@/lib/server/dm";
import type {
  EncounterData,
  LiveCharacter,
  LiveSessionRecord,
  Participant,
  SceneContextNote,
  TranscriptSegment,
} from "@/types";

export interface LiveSessionData {
  campaignId: string;
  campaignName: string;
  characters: LiveCharacter[];
  session: LiveSessionRecord;
  encounter: EncounterData | null;
  transcriptSegments: TranscriptSegment[];
  sceneContext: SceneContextNote[];
}

export async function loadLiveSessionData(): Promise<LiveSessionData> {
  const { supabase, campaign, campaignId } = await getActiveCampaignContext({
    redirectTo: "/campaigns",
  });

  if (!campaign.current_session_id) {
    redirect("/sessions");
  }

  const sessionId = campaign.current_session_id;

  const [
    { data: characters },
    { data: session },
    { data: encounter },
    { data: transcriptSegments },
    { data: recentEvents },
  ] = await Promise.all([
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
      .eq("id", sessionId)
      .single(),
    supabase
      .from("encounters")
      .select("id, status, round, active_turn_idx, ended_at, participants")
      .eq("session_id", sessionId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("transcript_segments")
      .select("id, speaker_label, text, started_at, annotations")
      .eq("session_id", sessionId)
      .order("started_at", { ascending: false })
      .limit(40),
    supabase
      .from("events")
      .select("id, type, summary, session_ts")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  if (!session || session.status === "ended") {
    redirect("/sessions");
  }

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

  return {
    campaignId,
    campaignName: campaign.name,
    characters: (characters ?? []) as LiveCharacter[],
    session: session as LiveSessionRecord,
    encounter: encounter
      ? {
          id: encounter.id,
          status: encounter.status as "active" | "ended",
          round: encounter.round,
          active_turn_idx: encounter.active_turn_idx,
          ended_at: encounter.ended_at,
          participants: encounter.participants as Participant[],
        }
      : null,
    transcriptSegments: ((transcriptSegments ?? []) as TranscriptSegment[])
      .slice()
      .reverse(),
    sceneContext,
  };
}
