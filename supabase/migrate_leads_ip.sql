-- ================================================================
-- Migracija: omejevanje števila prijav (rate limit) na prijavnici
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================
-- Vsaka prijava dobi zgoščeno vrednost IP naslova (sha256 s soljo iz
-- okoljske spremenljivke). Surovega IP-ja namenoma ne shranjujemo —
-- za štetje poskusov zadošča zgoščena vrednost, hkrati pa v bazi ni
-- osebnega podatka, ki ga ne potrebujemo.
-- ================================================================

alter table leads
  add column if not exists ip_hash text;

create index if not exists leads_ip_hash_idx
  on leads (ip_hash, created_at desc);
