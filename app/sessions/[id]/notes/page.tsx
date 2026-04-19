import { NotesEditor } from "./NotesEditor";
import { getOwnedSessionContext } from "@/lib/server/dm";

export default async function NotesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { session } = await getOwnedSessionContext<{
    id: string;
    session_number: number;
    title: string | null;
    status: "active" | "ended";
    started_at: string;
    notes: string | null;
    campaign_id: string;
  }>(
    id,
    "id, session_number, title, status, started_at, notes, campaign_id",
    { redirectTo: "/sessions" }
  );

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
