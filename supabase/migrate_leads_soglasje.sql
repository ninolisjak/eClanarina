-- ================================================================
-- Migration: soglasje s pogoji uporabe / politiko zasebnosti pri prijavi
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================

alter table leads
  add column if not exists soglasje_sprejeto_at timestamptz;
