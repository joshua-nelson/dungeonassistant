alter table encounters
  add column if not exists status text not null default 'active'
    check (status in ('active', 'ended')),
  add column if not exists ended_at timestamptz;

update encounters
set
  status = case
    when jsonb_array_length(participants) = 0 then 'ended'
    else 'active'
  end,
  ended_at = case
    when jsonb_array_length(participants) = 0 and ended_at is null then now()
    else ended_at
  end
where status is distinct from case
  when jsonb_array_length(participants) = 0 then 'ended'
  else 'active'
end
or (
  jsonb_array_length(participants) = 0
  and ended_at is null
);

create index if not exists idx_encounters_session_status
  on encounters(session_id, status, created_at desc);
