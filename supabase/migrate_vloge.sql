-- ================================================================
-- Migration: vloge (RBAC)
--   admin/tajnik = predsednik (poln dostop)
--   blagajnik    = člani + plačila + sporočila
--   trener       = samo svoje selekcije (branje članov)
--   clan         = lasten portal
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================

-- 1. Trener povezan na selekcije (trener vidi samo svoje selekcije)
alter table selekcije add column if not exists trener_id uuid references profili(id) on delete set null;
create index if not exists selekcije_trener_id_idx on selekcije(trener_id);

-- 2. Helper funkcije
create or replace function moja_vloga()
returns text language sql stable as $$
  select vloga from profili where id = auth.uid();
$$;

-- Predsednik / tajnik = poln dostop
create or replace function je_admin()
returns boolean language sql stable as $$
  select coalesce((select vloga in ('admin','tajnik') from profili where id = auth.uid()), false);
$$;

-- Lahko ureja člane in plačila (predsednik + blagajnik)
create or replace function lahko_ureja_clane()
returns boolean language sql stable as $$
  select coalesce((select vloga in ('admin','tajnik','blagajnik') from profili where id = auth.uid()), false);
$$;

-- 3. RLS: clani
drop policy if exists "clani_all" on clani;
drop policy if exists "clani_admin" on clani;
drop policy if exists "clani_member_select" on clani;
drop policy if exists "clani_member_update" on clani;
drop policy if exists "clani_uredi" on clani;
drop policy if exists "clani_trener_select" on clani;

-- predsednik + blagajnik: poln dostop do članov kluba
drop policy if exists "clani_uredi" on clani;
create policy "clani_uredi" on clani for all
  using (klub_id = moj_klub_id() and lahko_ureja_clane())
  with check (klub_id = moj_klub_id() and lahko_ureja_clane());

-- trener: samo branje članov v svojih selekcijah
drop policy if exists "clani_trener_select" on clani;
create policy "clani_trener_select" on clani for select
  using (
    klub_id = moj_klub_id()
    and moja_vloga() = 'trener'
    and selekcija_id in (select id from selekcije where trener_id = auth.uid())
  );

-- član: samo svoj zapis
drop policy if exists "clani_member_select" on clani;
create policy "clani_member_select" on clani for select
  using (user_id = auth.uid());
drop policy if exists "clani_member_update" on clani;
create policy "clani_member_update" on clani for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 4. RLS: placila
drop policy if exists "placila_all" on placila;
drop policy if exists "placila_admin" on placila;
drop policy if exists "placila_member_select" on placila;
drop policy if exists "placila_uredi" on placila;

drop policy if exists "placila_uredi" on placila;
create policy "placila_uredi" on placila for all
  using (klub_id = moj_klub_id() and lahko_ureja_clane())
  with check (klub_id = moj_klub_id() and lahko_ureja_clane());

drop policy if exists "placila_member_select" on placila;
create policy "placila_member_select" on placila for select
  using (clan_id = moj_clan_id() and moj_clan_id() is not null);

-- 5. RLS: selekcije — predsednik poln; osebje/trener bere
drop policy if exists "selekcije_all" on selekcije;
drop policy if exists "selekcije_admin" on selekcije;
drop policy if exists "selekcije_staff_select" on selekcije;

drop policy if exists "selekcije_admin" on selekcije;
create policy "selekcije_admin" on selekcije for all
  using (klub_id = moj_klub_id() and je_admin())
  with check (klub_id = moj_klub_id() and je_admin());

drop policy if exists "selekcije_staff_select" on selekcije;
create policy "selekcije_staff_select" on selekcije for select
  using (klub_id = moj_klub_id() and (lahko_ureja_clane() or trener_id = auth.uid()));

-- 6. RLS: tipi_clanarin — predsednik poln; osebje bere
drop policy if exists "tipi_all" on tipi_clanarin;
drop policy if exists "tipi_admin" on tipi_clanarin;
drop policy if exists "tipi_staff_select" on tipi_clanarin;

drop policy if exists "tipi_admin" on tipi_clanarin;
create policy "tipi_admin" on tipi_clanarin for all
  using (klub_id = moj_klub_id() and je_admin())
  with check (klub_id = moj_klub_id() and je_admin());

drop policy if exists "tipi_staff_select" on tipi_clanarin;
create policy "tipi_staff_select" on tipi_clanarin for select
  using (klub_id = moj_klub_id() and (lahko_ureja_clane() or moja_vloga() = 'trener'));

-- 7. RLS: klubi — urejanje samo predsednik
drop policy if exists "klub_update" on klubi;
drop policy if exists "klub_update" on klubi;
create policy "klub_update" on klubi for update using (id = moj_klub_id() and je_admin());
