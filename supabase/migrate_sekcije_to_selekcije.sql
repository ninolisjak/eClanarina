-- ================================================================
-- Migracija: sekcije -> selekcije
-- Zaženi v: Supabase Dashboard -> SQL Editor -> Run
-- Varno: alter table rename ohrani vse vrstice in FK povezave.
-- Datoteko je mogoče pognati večkrat — vsak korak preveri, ali je že opravljen.
-- ================================================================

-- 1. Preimenuj tabelo (ponovni zagon ne naredi nič)
do $$
begin
  if to_regclass('public.sekcije') is not null
     and to_regclass('public.selekcije') is null then
    alter table sekcije rename to selekcije;
  end if;
end $$;

-- 2. Preimenuj FK stolpec na clani (prav tako varno za ponovni zagon)
do $$
begin
  if exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'clani' and column_name = 'sekcija_id'
  ) and not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'clani' and column_name = 'selekcija_id'
  ) then
    alter table clani rename column sekcija_id to selekcija_id;
  end if;
end $$;

-- 3. Posodobi RLS policy (ime policyja je vezano na tabelo)
drop policy if exists "sekcije_all" on selekcije;
drop policy if exists "selekcije_all" on selekcije;
create policy "selekcije_all" on selekcije for all using (klub_id = moj_klub_id());
