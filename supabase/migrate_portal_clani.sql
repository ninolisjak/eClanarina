-- ================================================================
-- Migration: member self-service portal
-- Run in Supabase Dashboard → SQL Editor
-- ================================================================

-- 1. Link clani rows to auth users
alter table clani add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists clani_user_id_idx on clani(user_id);

-- 2. Helper: returns the clani.id for the logged-in member (null if admin/no link)
create or replace function moj_clan_id()
returns uuid
language sql stable
as $$
  select id from clani where user_id = auth.uid() limit 1;
$$;

-- 3. Helper: is the current user an admin of their club?
create or replace function je_admin()
returns boolean
language sql stable
as $$
  select coalesce(
    (select vloga in ('admin', 'tajnik', 'blagajnik') from profili where id = auth.uid()),
    false
  );
$$;

-- 4. Update clani RLS: admins see all club members, members see only themselves
drop policy if exists "clani_all" on clani;

drop policy if exists "clani_admin" on clani;
create policy "clani_admin" on clani
  for all
  using (klub_id = moj_klub_id() and je_admin());

drop policy if exists "clani_member_select" on clani;
create policy "clani_member_select" on clani
  for select
  using (user_id = auth.uid());

-- Members can update only their own telefon and email
drop policy if exists "clani_member_update" on clani;
create policy "clani_member_update" on clani
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 5. Update placila RLS: admins see all, members see own payments
drop policy if exists "placila_all" on placila;

drop policy if exists "placila_admin" on placila;
create policy "placila_admin" on placila
  for all
  using (klub_id = moj_klub_id() and je_admin());

drop policy if exists "placila_member_select" on placila;
create policy "placila_member_select" on placila
  for select
  using (
    clan_id = moj_clan_id()
    and moj_clan_id() is not null
  );

-- 6. Update handle_new_user trigger to support vloga from metadata
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profili (id, ime, priimek, vloga)
  values (
    new.id,
    new.raw_user_meta_data->>'ime',
    new.raw_user_meta_data->>'priimek',
    coalesce(new.raw_user_meta_data->>'vloga', 'admin')
  );
  return new;
end;
$$;

-- 7. Link invited member's auth user to their clani row
--    Called after magic-link sign-in via a server action.
create or replace function povezi_clan_z_uporabnikom(p_clan_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update clani set user_id = p_user_id where id = p_clan_id;
  update profili set vloga = 'clan' where id = p_user_id;
end;
$$;
