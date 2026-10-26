-- ================================================================
-- Migracija: berljiv sklic "SI00 <član>-<mesec>-<leto>" + DDV opomba
-- Zaženi v: Supabase Dashboard → SQL Editor → Run   (po migrate_ponavljajoca.sql)
--
-- Kaj naredi:
--  1. clani.stevilka      — zaporedna številka člana znotraj kluba (1, 2, 3 …),
--                           obstoječi člani jo dobijo po vrstnem redu vpisa
--  2. trigger, ki novemu članu dodeli naslednjo prosto številko v klubu
--  3. nov privzeti sklic plačila: SI00 077-02-2026
--        077  = številka člana (vsaj 3 mesta)
--        02   = mesec obračuna (iz placila.obdobje, sicer današnji mesec)
--        2026 = leto
--     Če ima član v istem mesecu že plačilo s tem sklicem (npr. vadnina in
--     članarina), dobi drugo plačilo 077-0202-2026, tretje 077-0203-2026 …
--     Tako ostane vsak sklic v klubu enoličen in uvoz izpiskov ga zanesljivo ujame.
--  4. klubi.ddv_zavezanec — ko je false (privzeto), položnica izpiše, da DDV
--                           ni obračunan po 1. odst. 94. člena ZDDV-1
--
-- Obstoječih sklicev NE spreminja — člani so po njih morda že plačali.
-- ================================================================

-- 1. Številka člana ------------------------------------------------
alter table clani add column if not exists stevilka integer;

with ostevilceni as (
  select id,
         row_number() over (partition by klub_id order by datum_vpisa, created_at, id)
           + coalesce((select max(c2.stevilka) from clani c2 where c2.klub_id = c.klub_id), 0) as st
    from clani c
   where stevilka is null
)
update clani c
   set stevilka = o.st
  from ostevilceni o
 where c.id = o.id;

create unique index if not exists clani_klub_stevilka_uidx on clani (klub_id, stevilka);

-- 2. Številka za nove člane -----------------------------------------
create or replace function clani_privzeta_stevilka()
returns trigger
language plpgsql
as $$
begin
  if new.stevilka is null then
    -- Zaklep na klub, da dva hkratna vnosa ne dobita iste številke.
    perform pg_advisory_xact_lock(hashtext('clani_stevilka:' || new.klub_id::text));
    select coalesce(max(stevilka), 0) + 1 into new.stevilka
      from clani where klub_id = new.klub_id;
  end if;
  return new;
end;
$$;

drop trigger if exists clani_privzeta_stevilka on clani;
create trigger clani_privzeta_stevilka
  before insert on clani
  for each row execute procedure clani_privzeta_stevilka();

-- 3. Privzeti sklic plačila -----------------------------------------
create or replace function placila_privzeti_sklic()
returns trigger
language plpgsql
as $$
declare
  st_clana integer;
  mesec    text;
  leto     text;
  osnova   text;
  kandidat text;
  n        integer := 1;
begin
  if new.sklic is not null and btrim(new.sklic) <> '' then
    return new;
  end if;

  select stevilka into st_clana from clani where id = new.clan_id;
  if st_clana is null then
    new.sklic := 'SI00 ' || new.stevilka::text;   -- staro obnašanje kot rezerva
    return new;
  end if;

  -- Mesec obračuna: obdobje '2026-09' ga ima že zapisanega, sicer današnji
  -- datum po ljubljanskem času (ne UTC — cron teče ob 07:00 UTC).
  if new.obdobje ~ '^\d{4}-\d{2}$' then
    leto  := substr(new.obdobje, 1, 4);
    mesec := substr(new.obdobje, 6, 2);
  else
    leto  := to_char(now() at time zone 'Europe/Ljubljana', 'YYYY');
    mesec := to_char(now() at time zone 'Europe/Ljubljana', 'MM');
  end if;

  osnova   := lpad(st_clana::text, 3, '0');
  kandidat := 'SI00 ' || osnova || '-' || mesec || '-' || leto;

  perform pg_advisory_xact_lock(hashtext('placila_sklic:' || new.klub_id::text));
  while exists (select 1 from placila where klub_id = new.klub_id and sklic = kandidat) loop
    n := n + 1;
    kandidat := 'SI00 ' || osnova || '-' || mesec || lpad(n::text, 2, '0') || '-' || leto;
  end loop;

  new.sklic := kandidat;
  return new;
end;
$$;

drop trigger if exists placila_privzeti_sklic on placila;
create trigger placila_privzeti_sklic
  before insert on placila
  for each row execute procedure placila_privzeti_sklic();

create index if not exists placila_klub_sklic_idx on placila (klub_id, sklic);

-- 4. DDV -------------------------------------------------------------
alter table klubi add column if not exists ddv_zavezanec boolean not null default false;
