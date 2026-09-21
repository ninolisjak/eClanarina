-- ================================================================
-- Migracija: samodejno ponavljajoče se članarine
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
--
-- Kaj naredi:
--  1. tipi_clanarin dobi nastavitve samodejnega obračunavanja
--     (ali je vklopljeno, kateri dan v mesecu, rok plačila, pošlji email)
--  2. placila dobita tip_clanarine_id in obdobje ('2026-09', '2026-H1', '2026')
--  3. unikaten indeks (clan_id, tip_clanarine_id, obdobje) prepreči
--     podvojena plačila, če se cron izvede večkrat
-- ================================================================

-- 1. Nastavitve samodejnega obračunavanja na tipu članarine
alter table tipi_clanarin add column if not exists samodejno     boolean not null default false;
alter table tipi_clanarin add column if not exists dan_v_mesecu  int     not null default 1;
alter table tipi_clanarin add column if not exists mesec_v_letu  int     not null default 9;
alter table tipi_clanarin add column if not exists rok_dni       int     not null default 14;
alter table tipi_clanarin add column if not exists poslji_email  boolean not null default true;

-- Dan omejimo na 1–28, da obstaja v vsakem mesecu (tudi februarja).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'tipi_clanarin_dan_v_mesecu_chk') then
    alter table tipi_clanarin add constraint tipi_clanarin_dan_v_mesecu_chk
      check (dan_v_mesecu between 1 and 28);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'tipi_clanarin_mesec_v_letu_chk') then
    alter table tipi_clanarin add constraint tipi_clanarin_mesec_v_letu_chk
      check (mesec_v_letu between 1 and 12);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'tipi_clanarin_rok_dni_chk') then
    alter table tipi_clanarin add constraint tipi_clanarin_rok_dni_chk
      check (rok_dni between 0 and 90);
  end if;
end $$;

-- 2. Povezava plačila s tipom članarine + oznaka obdobja
alter table placila add column if not exists tip_clanarine_id uuid references tipi_clanarin(id) on delete set null;
alter table placila add column if not exists obdobje          text;

-- 3. Idempotenca: en član dobi za isti tip in isto obdobje samo eno plačilo.
--    Ročno vnesena plačila imajo obdobje NULL — v Postgresu se NULL vrednosti
--    v unikatnem indeksu ne štejejo za enake, zato jih to ne omejuje.
create unique index if not exists placila_ponovitev_uniq
  on placila (clan_id, tip_clanarine_id, obdobje);

create index if not exists placila_tip_idx on placila (tip_clanarine_id);
