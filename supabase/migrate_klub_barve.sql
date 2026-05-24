-- ================================================================
-- Migration: add customizable club colors
-- Run in: Supabase Dashboard → SQL Editor → Run
-- ================================================================
--
-- Adds two hex-color columns to klubi so each club can pick its own
-- primary + secondary brand color. NULL = use the neutral default.
-- ================================================================

alter table klubi
  add column if not exists barva_primary   text,
  add column if not exists barva_secondary text;
