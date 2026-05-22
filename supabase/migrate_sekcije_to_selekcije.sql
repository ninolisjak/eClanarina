-- ================================================================
-- Migracija: sekcije -> selekcije
-- Zaženi v: Supabase Dashboard -> SQL Editor -> Run
-- Varno: alter table rename ohrani vse vrstice in FK povezave.
-- ================================================================

-- 1. Preimenuj tabelo
alter table sekcije rename to selekcije;

-- 2. Preimenuj FK stolpec na clani
alter table clani rename column sekcija_id to selekcija_id;

-- 3. Posodobi RLS policy (ime policyja je vezano na tabelo)
drop policy if exists "sekcije_all" on selekcije;
create policy "selekcije_all" on selekcije for all using (klub_id = moj_klub_id());
