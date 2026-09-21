-- ================================================================
-- Migracija: samodejni sklic (SI00) + evidenca poslanih UPN nalogov
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
--
-- Kaj naredi:
--  1. placila.stevilka   — zaporedna številka plačila (bigserial),
--                          uporabljena za samodejni sklic "SI00 <stevilka>"
--  2. placila.upn_poslan_at — kdaj je bil članu nazadnje poslan UPN po e-pošti
--  3. trigger, ki ob vstavljanju plačila brez sklica nastavi "SI00 <stevilka>"
--  4. dopolni sklic pri obstoječih plačilih brez sklica
-- ================================================================

alter table placila add column if not exists stevilka bigserial;
alter table placila add column if not exists upn_poslan_at timestamptz;

create or replace function placila_privzeti_sklic()
returns trigger
language plpgsql
as $$
begin
  if new.sklic is null or btrim(new.sklic) = '' then
    new.sklic := 'SI00 ' || new.stevilka::text;
  end if;
  return new;
end;
$$;

drop trigger if exists placila_privzeti_sklic on placila;
drop trigger if exists placila_privzeti_sklic on placila;
create trigger placila_privzeti_sklic
  before insert on placila
  for each row execute procedure placila_privzeti_sklic();

update placila
   set sklic = 'SI00 ' || stevilka::text
 where sklic is null or btrim(sklic) = '';

create index if not exists placila_klub_status_idx on placila (klub_id, status);
