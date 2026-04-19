import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { NotesEditor } from "./NotesEditor";

export default async function NotesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: session } = await supabase
    .from("sessions")
    .select("id, session_number, title, status, started_at, notes, campaign_id")
    .eq("id", id)
    .single();

  if (!session) redirect("/sessions");

  // Verify ownership
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("dm_user_id")
    .eq("id", session.campaign_id)
    .single();

  if (!campaign || campaign.dm_user_id !== user.id) redirect("/sessions");

  return (
    <NotesEditor
      sessionId={session.id}
      sessionNumber={session.session_number}
      sessionTitle={session.title}
      startedAt={session.started_at}
      isActive={session.status === "active"}
      initialNotes={session.notes ?? ""}
    />
  );
}
