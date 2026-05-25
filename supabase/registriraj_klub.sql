-- ================================================================
-- Zaženi v Supabase SQL Editor (enkrat)
-- ================================================================

-- Naredi klub + poveže profil atomično, bypass RLS
create or replace function registriraj_klub(p_ime_kluba text)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_klub_id uuid;
begin
  insert into klubi (ime) values (p_ime_kluba) returning id into v_klub_id;
  update profili set klub_id = v_klub_id, vloga = 'admin' where id = auth.uid();
  return v_klub_id;
end;
$$;
