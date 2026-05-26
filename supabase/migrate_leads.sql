-- ================================================================
-- Migration: leads (prijave z landing page – 2-stopenjska potrditev)
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================
-- Flow:
--   1) Obiskovalec landing page izpolni signup modal → vrstica
--      v "leads" s status='pending' in approval_token. Mail z
--      "odobri" linkom gre na info@klubis.si.
--   2) Admin klikne link → status='approved', generira se
--      user_confirm_token in user prejme mail s potrditvenim
--      linkom.
--   3) User klikne potrditveni link → status='confirmed', sproži
--      se Supabase magic link za prvo prijavo.
-- ================================================================

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  ime text not null,
  priimek text not null,
  ime_kluba text not null,
  telefon text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'confirmed', 'completed')),
  approval_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  user_confirm_token text unique,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  confirmed_at timestamptz,
  rejected_at timestamptz,
  notes text
);

create index if not exists leads_email_idx on leads (email);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_approval_token_idx on leads (approval_token);
create index if not exists leads_user_confirm_token_idx on leads (user_confirm_token);

-- RLS: tabelo dostopa samo service_role (API routes z admin clientom).
-- Brez politik = noben anon/authenticated request je ne vidi.
alter table leads enable row level security;
