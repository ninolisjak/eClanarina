-- ================================================================
-- Migration: superadmin_log (event & error log for founders panel)
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================

create table if not exists superadmin_log (
  id         uuid primary key default gen_random_uuid(),
  tip        text not null check (tip in ('api_error', 'cron_result', 'lead_event', 'info')),
  izvor      text not null,   -- e.g. '/api/leads/prijava', 'superadmin'
  sporocilo  text not null,
  podatki    jsonb,           -- arbitrary structured payload
  created_at timestamptz not null default now()
);

create index if not exists superadmin_log_tip_idx  on superadmin_log (tip);
create index if not exists superadmin_log_time_idx on superadmin_log (created_at desc);

-- RLS enabled, no policies = only service_role can access
alter table superadmin_log enable row level security;
