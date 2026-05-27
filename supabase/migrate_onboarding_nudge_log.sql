-- ================================================================
-- Migration: onboarding_nudge_log
-- Idempotency table for onboarding nudge emails.
-- ================================================================

create table if not exists onboarding_nudge_log (
  id         uuid primary key default gen_random_uuid(),
  klub_id    uuid not null references klubi(id) on delete cascade,
  tip        text not null check (tip in ('iban', 'members')),
  sent_at    timestamptz not null default now(),
  unique (klub_id, tip)
);

alter table onboarding_nudge_log enable row level security;
