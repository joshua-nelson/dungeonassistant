import { SessionScreen } from "@/components/SessionScreen";
import { loadLiveSessionData } from "@/lib/server/live-session";

export default async function Home() {
  const liveSessionData = await loadLiveSessionData();

  return (
    <SessionScreen
      campaignId={liveSessionData.campaignId}
      campaignName={liveSessionData.campaignName}
      characters={liveSessionData.characters}
      session={liveSessionData.session}
      encounter={liveSessionData.encounter}
      transcriptSegments={liveSessionData.transcriptSegments}
      sceneContext={liveSessionData.sceneContext}
    />
  );
}
