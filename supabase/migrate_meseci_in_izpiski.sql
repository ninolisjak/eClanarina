-- ================================================================
-- Migracija: meseci plačevanja članarine, pavziranje člana,
--            uvoz bančnih izpiskov (camt.053)
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
--
-- Predpogoj: migrate_ponavljajoca.sql
-- ================================================================

-- 1. Meseci, v katerih se članarina plačuje ----------------------------------
--    Privzeto vseh 12; klub lahko izbere npr. samo sezono (september–junij).
alter table tipi_clanarin
  add column if not exists meseci int[] not null default '{1,2,3,4,5,6,7,8,9,10,11,12}';

--    Posamezen član lahko ima svoj nabor mesecev. NULL = uporabi nastavitev tipa.
alter table clani
  add column if not exists meseci_clanarine int[];

-- 2. Pavziranje članarine za posameznega člana -------------------------------
--    clanarina_pavza_do = NULL ob vklopljeni pavzi pomeni "do preklica".
alter table clani add column if not exists clanarina_pavzirana boolean not null default false;
alter table clani add column if not exists clanarina_pavza_do  date;
alter table clani add column if not exists clanarina_pavza_opomba text;

-- 3. Bančne transakcije iz uvoženih izpiskov ---------------------------------
create table if not exists banka_transakcije (
  id           uuid primary key default gen_random_uuid(),
  klub_id      uuid not null references klubi(id) on delete cascade,
  -- Enolična oznaka transakcije iz izpiska; prepreči podvojitev ob ponovnem uvozu.
  kljuc        text not null,
  datum        date not null,
  znesek       numeric(10,2) not null,
  valuta       text not null default 'EUR',
  sklic        text,
  placnik      text,
  opis         text,
  -- Plačilo, s katerim je bila transakcija povezana ob potrditvi.
  placilo_id   uuid references placila(id) on delete set null,
  status       text not null default 'nepojasnjeno'
                 check (status in ('nepojasnjeno', 'ujeto', 'prezrto')),
  izpisek_ime  text,
  created_at   timestamptz not null default now(),
  unique (klub_id, kljuc)
);

create index if not exists banka_transakcije_klub_status_idx
  on banka_transakcije (klub_id, status);
create index if not exists banka_transakcije_sklic_idx
  on banka_transakcije (klub_id, sklic);

alter table banka_transakcije enable row level security;

-- Dostop imata predsednik/tajnik in blagajnik — isto kot pri plačilih.
drop policy if exists "banka_transakcije_uredi" on banka_transakcije;
drop policy if exists "banka_transakcije_uredi" on banka_transakcije;
create policy "banka_transakcije_uredi" on banka_transakcije for all
  using (klub_id = moj_klub_id() and lahko_ureja_clane())
  with check (klub_id = moj_klub_id() and lahko_ureja_clane());
