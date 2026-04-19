import Link from "next/link";
import { CharacterManager } from "@/components/CharacterManager";
import { getActiveCampaignContext } from "@/lib/server/dm";

export default async function CharactersPage() {
  const { supabase, campaign, campaignId } = await getActiveCampaignContext({
    redirectTo: "/campaigns",
  });

  const { data: characters } = await supabase
    .from("characters")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("is_npc", { ascending: true })
    .order("name", { ascending: true });

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-0)" }}>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/" className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              ← Back to session
            </Link>
            <h1 className="font-serif text-2xl mt-1" style={{ color: "var(--ink-0)" }}>
              Party &amp; NPCs
            </h1>
            <p className="text-sm" style={{ color: "var(--ink-3)" }}>
              {campaign.name}
            </p>
          </div>
        </div>
        <CharacterManager characters={characters ?? []} />
      </div>
    </div>
  );
}
