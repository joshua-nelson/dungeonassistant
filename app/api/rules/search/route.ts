import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { Tables } from "@/types/supabase";
import { createClient } from "@/utils/supabase/server";
import type { RulesResult } from "@/types";

function buildSource(section: string, subsection: string | null) {
  return subsection ? `${section} · ${subsection}` : section;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query) {
    return NextResponse.json({ results: [] satisfies RulesResult[] });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const pattern = `%${query}%`;
  const { data, error } = await supabase
    .from("rules_chunks")
    .select("section, subsection, text")
    .or(`section.ilike.${pattern},subsection.ilike.${pattern},text.ilike.${pattern}`)
    .limit(5);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as Pick<Tables<"rules_chunks">, "section" | "subsection" | "text">[];

  const results: RulesResult[] = rows.map((row) => ({
    title: row.subsection ?? row.section,
    source: buildSource(row.section, row.subsection),
    body: row.text,
  }));

  return NextResponse.json({ results });
}
