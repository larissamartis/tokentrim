-- TokenTrim schema. Run once in the Supabase SQL editor (or `supabase db push`).
-- Row-level security is on for every table with no policies, so the public anon key
-- can't read or write anything. Only the server, using the service-role key, can.

-- Saved reports. No email or company here: those live in `leads`, so a public
-- report can never leak who created it.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text references reports(id) on delete set null,
  email text not null check (char_length(email) <= 254),
  company text check (char_length(company) <= 120),
  role text check (char_length(role) <= 80),
  spend_band text check (char_length(spend_band) <= 40),
  kind text not null check (kind in ('report', 'call', 'price_alert')),
  monthly_savings numeric,
  created_at timestamptz not null default now()
);
create index if not exists leads_created_at on leads (created_at desc);

-- Fixed-window rate limiting. key = "<route>:<hashed ip>".
create table if not exists rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count integer not null
);

-- Running LLM spend per UTC day, for the hard daily cap.
create table if not exists llm_spend (
  day date primary key,
  usd numeric not null default 0,
  calls integer not null default 0
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table llm_spend enable row level security;

-- Count one hit; returns true if the caller is still within the limit.
-- Atomic: concurrent requests can't both slip under the limit.
create or replace function hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
as $$
declare
  current_count integer;
begin
  insert into rate_limits as r (key, window_start, count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    count = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning count into current_count;
  return current_count <= p_limit;
end;
$$;

-- Reserve the worst-case cost of one LLM call against today's cap.
-- Returns false (and reserves nothing) if it would take today past the cap.
create or replace function reserve_llm_spend(p_usd numeric, p_cap numeric)
returns boolean
language plpgsql
as $$
declare
  today date := (now() at time zone 'utc')::date;
  reserved boolean;
begin
  insert into llm_spend (day) values (today) on conflict (day) do nothing;
  update llm_spend
     set usd = usd + p_usd, calls = calls + 1
   where day = today and usd + p_usd <= p_cap
  returning true into reserved;
  return coalesce(reserved, false);
end;
$$;

revoke execute on function hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function reserve_llm_spend(numeric, numeric) from public, anon, authenticated;

-- Newer Supabase projects don't always grant the API roles access to tables created
-- in SQL, so grant the server role exactly what it needs, explicitly.
grant usage on schema public to service_role;
grant select, insert, update on reports, leads, rate_limits, llm_spend to service_role;
grant usage on all sequences in schema public to service_role;
grant execute on function hit_rate_limit(text, integer, integer) to service_role;
grant execute on function reserve_llm_spend(numeric, numeric) to service_role;
notify pgrst, 'reload schema';
