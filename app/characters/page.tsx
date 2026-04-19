import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { CharacterManager } from "@/components/CharacterManager";

export default async function CharactersPage() {
  const cookieStore = await cookies();
  const campaignId = cookieStore.get("active_campaign_id")?.value;
  if (!campaignId) redirect("/campaigns");

  const supabase = createClient(cookieStore);

  const [{ data: characters }, { data: campaign }] = await Promise.all([
    supabase
      .from("characters")
      .select("*")
      .eq("campaign_id", campaignId)
      .order("is_npc", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("campaigns").select("name").eq("id", campaignId).single(),
  ]);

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
              {campaign?.name}
            </p>
          </div>
        </div>
        <CharacterManager characters={characters ?? []} />
      </div>
    </div>
  );
}
