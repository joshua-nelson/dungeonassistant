"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

async function getSupabaseAndCampaign() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const campaignId = cookieStore.get("active_campaign_id")?.value;
  if (!campaignId) redirect("/campaigns");
  return { supabase, campaignId };
}

export interface CharacterInput {
  name: string;
  player_name: string;
  race: string;
  class: string;
  level: number;
  hp_current: number;
  hp_max: number;
  ac: number;
  initiative_bonus: number;
  speed: number;
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
  portrait_hue: number;
  is_npc: boolean;
}

export async function createCharacter(input: CharacterInput) {
  const { supabase, campaignId } = await getSupabaseAndCampaign();
  const { error } = await supabase.from("characters").insert({ ...input, campaign_id: campaignId });
  if (error) throw new Error(error.message);
  revalidatePath("/characters");
  revalidatePath("/");
}

export async function updateCharacter(id: string, input: Partial<CharacterInput>) {
  const { supabase } = await getSupabaseAndCampaign();
  const { error } = await supabase.from("characters").update(input).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/characters");
  revalidatePath("/");
}

export async function deleteCharacter(id: string) {
  const { supabase } = await getSupabaseAndCampaign();
  const { error } = await supabase.from("characters").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/characters");
  revalidatePath("/");
}
