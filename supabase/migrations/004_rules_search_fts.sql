create or replace function sync_rules_chunks_fts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.fts := to_tsvector(
    'english',
    concat_ws(' ', coalesce(new.section, ''), coalesce(new.subsection, ''), coalesce(new.text, ''))
  );
  return new;
end;
$$;

drop trigger if exists trg_rules_chunks_fts on rules_chunks;

create trigger trg_rules_chunks_fts
before insert or update on rules_chunks
for each row execute function sync_rules_chunks_fts();

update rules_chunks
set fts = to_tsvector(
  'english',
  concat_ws(' ', coalesce(section, ''), coalesce(subsection, ''), coalesce(text, ''))
);

create or replace function search_rules_chunks(query_text text, result_limit integer default 5)
returns table (
  section text,
  subsection text,
  text text,
  rank real
)
language sql
stable
security definer
set search_path = public
as $$
  with query as (
    select websearch_to_tsquery('english', query_text) as tsquery
  )
  select
    rules_chunks.section,
    rules_chunks.subsection,
    rules_chunks.text,
    ts_rank_cd(rules_chunks.fts, query.tsquery)::real as rank
  from rules_chunks, query
  where rules_chunks.fts @@ query.tsquery
  order by rank desc, rules_chunks.section, rules_chunks.subsection nulls last
  limit greatest(result_limit, 1);
$$;

grant execute on function search_rules_chunks(text, integer) to authenticated;
