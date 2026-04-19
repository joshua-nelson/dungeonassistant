"use server";

import { redirect } from "next/navigation";
import { getAuthedContext } from "@/lib/server/dm";

export async function createCampaign(name: string, description: string, system: string) {
  const { supabase, user, cookieStore } = await getAuthedContext();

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
  const { supabase, user, cookieStore } = await getAuthedContext();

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
