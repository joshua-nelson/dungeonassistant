import { createClient } from "@supabase/supabase-js";

const SOURCE_URL =
  process.env.RULES_SOURCE_URL ??
  "https://dokk.org/library/dungeons_dragons_srd_v5.1";
const SUPABASE_URL =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BATCH_SIZE = Number(process.env.RULES_SEED_BATCH_SIZE ?? 100);
const RESET_FIRST = process.argv.includes("--reset");
const DRY_RUN = process.argv.includes("--dry-run");

if ((!SUPABASE_URL || !SERVICE_ROLE_KEY) && !DRY_RUN) {
  console.error(
    "Missing SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
  );
  console.error(
    "This script needs a write-capable service role key to seed rules_chunks."
  );
  process.exit(1);
}

const html = await fetchText(SOURCE_URL);
const plaintext = extractPlaintext(html);
const chunks = buildRuleChunks(plaintext);

if (chunks.length === 0) {
  console.error("No rules chunks were generated from the source document.");
  process.exit(1);
}

console.log(`Prepared ${chunks.length} rules chunks from ${SOURCE_URL}.`);

if (DRY_RUN) {
  console.log("Dry run only. Sample chunk:");
  console.log(JSON.stringify(chunks[0], null, 2));
  process.exit(0);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

if (RESET_FIRST) {
  const { error } = await supabase
    .from("rules_chunks")
    .delete()
    .not("id", "is", null);

  if (error) {
    console.error("Failed clearing rules_chunks before reseed:", error.message);
    process.exit(1);
  }
}

for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
  const batch = chunks.slice(i, i + BATCH_SIZE);
  const { error } = await supabase.from("rules_chunks").insert(batch);
  if (error) {
    console.error(`Failed inserting batch ${i / BATCH_SIZE + 1}:`, error.message);
    process.exit(1);
  }
  console.log(
    `Inserted ${Math.min(i + BATCH_SIZE, chunks.length)} / ${chunks.length}`
  );
}

console.log("Rules seed complete.");

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "DungeonAssistant seed-rules/1.0",
      accept: "text/html,text/plain;q=0.9,*/*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed fetching ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

function extractPlaintext(html) {
  const preMatch = html.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
  const source = preMatch ? preMatch[1] : html;

  return decodeHtmlEntities(source)
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "")
    .replace(/System Reference Document 5\.1\s+\d+/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildRuleChunks(plaintext) {
  const lines = plaintext
    .split("\n")
    .map((line) => normalizeLine(line))
    .filter(Boolean);

  const chunks = [];
  let section = "SRD 5.1";
  let subsection = null;
  let paragraph = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join(" ").replace(/\s+/g, " ").trim();
    paragraph = [];

    if (text.length < 80) return;

    for (const piece of splitChunk(text, 1200)) {
      chunks.push({
        section,
        subsection,
        text: piece,
      });
    }
  };

  for (const line of lines) {
    if (looksLikeSection(line)) {
      flushParagraph();
      section = line;
      subsection = null;
      continue;
    }

    if (looksLikeSubsection(line)) {
      flushParagraph();
      subsection = line;
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  return dedupeChunks(chunks);
}

function normalizeLine(line) {
  return line
    .replace(/\s+/g, " ")
    .replace(/^\d+\s+/, "")
    .replace(/\s+$/g, "")
    .trim();
}

function looksLikeSection(line) {
  if (line.length < 3 || line.length > 80) return false;
  if (/[.:;!?]$/.test(line)) return false;
  if (/^(Legal Information|License|Plaintext)$/i.test(line)) return false;
  if (/^[A-Z][A-Za-z0-9'’(),/-]+(?: [A-Z][A-Za-z0-9'’(),/-]+){0,6}$/.test(line)) {
    return true;
  }
  return /^[A-Z][A-Z0-9'’(),/-]+(?: [A-Z0-9'’(),/-]+){0,8}$/.test(line);
}

function looksLikeSubsection(line) {
  if (line.length < 3 || line.length > 100) return false;
  if (/[.:;!?]$/.test(line)) return false;
  return /^[A-Z][A-Za-z0-9'’(),/-]+(?: [A-Z][A-Za-z0-9'’(),/-]+){0,10}$/.test(line);
}

function splitChunk(text, limit) {
  if (text.length <= limit) return [text];

  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    const next = current ? `${current} ${sentence}` : sentence;
    if (next.length <= limit) {
      current = next;
      continue;
    }

    if (current) chunks.push(current);
    current = sentence;
  }

  if (current) chunks.push(current);
  return chunks;
}

function dedupeChunks(chunks) {
  const seen = new Set();
  return chunks.filter((chunk) => {
    const key = `${chunk.section}::${chunk.subsection ?? ""}::${chunk.text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function decodeHtmlEntities(input) {
  return input
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&mdash;/g, "-")
    .replace(/&ndash;/g, "-")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}
