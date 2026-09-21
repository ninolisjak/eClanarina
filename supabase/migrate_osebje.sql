-- ================================================================
-- Migration: vabljenje osebja (blagajnik / trener)
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- Predpogoj: migrate_vloge.sql je že pognan.
-- ================================================================

-- 1. Helper funkcije naredimo SECURITY DEFINER, da ne pride do
--    rekurzije, ko jih uporabimo v RLS politikah na tabeli profili.
create or replace function moj_klub_id()
returns uuid language sql stable security definer set search_path = public as $$
  select klub_id from profili where id = auth.uid();
$$;

create or replace function je_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select vloga in ('admin','tajnik') from profili where id = auth.uid()), false);
$$;

create or replace function moja_vloga()
returns text language sql stable security definer set search_path = public as $$
  select vloga from profili where id = auth.uid();
$$;

create or replace function lahko_ureja_clane()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select vloga in ('admin','tajnik','blagajnik') from profili where id = auth.uid()), false);
$$;

-- 2. profili RLS: predsednik vidi in ureja osebje svojega kluba
drop policy if exists "profili_admin_select" on profili;
drop policy if exists "profili_admin_update" on profili;

drop policy if exists "profili_admin_select" on profili;
create policy "profili_admin_select" on profili for select
  using (klub_id = moj_klub_id() and je_admin());

drop policy if exists "profili_admin_update" on profili;
create policy "profili_admin_update" on profili for update
  using (klub_id = moj_klub_id() and je_admin());

-- 3. Poveži povabljeno osebje z njegovim klubom in vlogo
create or replace function povezi_osebje_z_klubom(p_user_id uuid, p_klub_id uuid, p_vloga text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update profili set klub_id = p_klub_id, vloga = p_vloga where id = p_user_id;
end;
$$;
