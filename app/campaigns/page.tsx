import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { CampaignList } from "@/components/CampaignList";

export default async function CampaignsPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("id, name, description, system, created_at, dm_user_id")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-0)" }}>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <span className="font-serif text-3xl" style={{ color: "var(--accent)" }}>
            DM Copilot
          </span>
          <p className="text-sm mt-1" style={{ color: "var(--ink-3)" }}>
            Your campaigns
          </p>
        </div>
        <CampaignList campaigns={campaigns ?? []} />
      </div>
    </div>
  );
}
