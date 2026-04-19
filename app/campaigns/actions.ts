"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function createCampaign(name: string, description: string, system: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("campaigns")
    .insert({ name, description: description || null, system, dm_user_id: user.id })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  cookieStore.set("active_campaign_id", data.id, { path: "/", sameSite: "lax" });
  redirect("/");
}

export async function selectCampaign(campaignId: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id")
    .eq("id", campaignId)
    .eq("dm_user_id", user.id)
    .maybeSingle();

  if (!campaign) throw new Error("Campaign not found");

  cookieStore.set("active_campaign_id", campaignId, { path: "/", sameSite: "lax" });
  redirect("/");
}
