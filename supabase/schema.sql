-- ================================================================
-- Klubis – baza podatkov
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================

-- 1. TABELE
-- ----------------------------------------------------------------

create table if not exists klubi (
  id            uuid primary key default gen_random_uuid(),
  ime           text not null,
  email         text,
  telefon       text,
  naslov        text,
  posta         text,
  davcna_stevilka text,
  iban          text,
  banka         text,
  bic           text,
  created_at    timestamptz not null default now()
);

create table if not exists profili (
  id            uuid primary key references auth.users(id) on delete cascade,
  klub_id       uuid references klubi(id) on delete set null,
  ime           text,
  priimek       text,
  telefon       text,
  vloga         text not null default 'clan',
  created_at    timestamptz not null default now()
);

create table if not exists selekcije (
  id            uuid primary key default gen_random_uuid(),
  klub_id       uuid not null references klubi(id) on delete cascade,
  ime           text not null,
  trener        text,
  termin        text,
  created_at    timestamptz not null default now()
);

create table if not exists tipi_clanarin (
  id            uuid primary key default gen_random_uuid(),
  klub_id       uuid not null references klubi(id) on delete cascade,
  ime           text not null,
  cena          numeric(10,2) not null,
  obdobje       text not null check (obdobje in ('mesecno', 'dvomesecno', 'letno', 'polletno')),
  opis          text,
  created_at    timestamptz not null default now()
);

create table if not exists clani (
  id              uuid primary key default gen_random_uuid(),
  klub_id         uuid not null references klubi(id) on delete cascade,
  selekcija_id    uuid references selekcije(id) on delete set null,
  tip_clanarine_id uuid references tipi_clanarin(id) on delete set null,
  ime             text not null,
  priimek         text not null,
  email           text,
  telefon         text,
  datum_rojstva   date,
  status          text not null default 'aktiven'
                    check (status in ('aktiven', 'neaktiven', 'v_mirovanju')),
  datum_vpisa     date not null default current_date,
  created_at      timestamptz not null default now()
);

create table if not exists placila (
  id                  uuid primary key default gen_random_uuid(),
  clan_id             uuid not null references clani(id) on delete cascade,
  klub_id             uuid not null references klubi(id) on delete cascade,
  znesek              numeric(10,2) not null,
  namen               text,
  sklic               text,
  datum_placila       date,
  datum_zapadlosti    date,
  status              text not null default 'neplacano'
                        check (status in ('placano', 'neplacano', 'delno', 'zapadlo')),
  created_at          timestamptz not null default now()
);


-- 2. ROW LEVEL SECURITY
-- ----------------------------------------------------------------

alter table klubi          enable row level security;
alter table profili        enable row level security;
alter table selekcije      enable row level security;
alter table tipi_clanarin  enable row level security;
alter table clani          enable row level security;
alter table placila        enable row level security;

-- Helper: vrne klub_id prijavljenega uporabnika
create or replace function moj_klub_id()
returns uuid
language sql stable
as $$
  select klub_id from profili where id = auth.uid();
$$;

-- profili: vsak vidi samo svojo vrstico
drop policy if exists "profil_select" on profili;
drop policy if exists "profil_insert" on profili;
drop policy if exists "profil_update" on profili;
drop policy if exists "profil_select" on profili;
create policy "profil_select" on profili for select using (id = auth.uid());
drop policy if exists "profil_insert" on profili;
create policy "profil_insert" on profili for insert with check (id = auth.uid());
drop policy if exists "profil_update" on profili;
create policy "profil_update" on profili for update using (id = auth.uid());

-- klubi: samo član kluba
drop policy if exists "klub_select" on klubi;
drop policy if exists "klub_insert" on klubi;
drop policy if exists "klub_update" on klubi;
drop policy if exists "klub_select" on klubi;
create policy "klub_select" on klubi for select using (id = moj_klub_id());
drop policy if exists "klub_insert" on klubi;
create policy "klub_insert" on klubi for insert with check (true); -- ob registraciji (še ni profila)
drop policy if exists "klub_update" on klubi;
create policy "klub_update" on klubi for update using (id = moj_klub_id());

-- selekcije
drop policy if exists "selekcije_all" on selekcije;
drop policy if exists "selekcije_all" on selekcije;
create policy "selekcije_all" on selekcije for all using (klub_id = moj_klub_id());

-- tipi_clanarin
drop policy if exists "tipi_all" on tipi_clanarin;
drop policy if exists "tipi_all" on tipi_clanarin;
create policy "tipi_all" on tipi_clanarin for all using (klub_id = moj_klub_id());

-- clani
drop policy if exists "clani_all" on clani;
drop policy if exists "clani_all" on clani;
create policy "clani_all" on clani for all using (klub_id = moj_klub_id());

-- placila
drop policy if exists "placila_all" on placila;
drop policy if exists "placila_all" on placila;
create policy "placila_all" on placila for all using (klub_id = moj_klub_id());


-- 3. TRIGGER: ob registraciji avtomatsko ustvari prazen profil
-- ----------------------------------------------------------------

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profili (id, ime, priimek)
  values (
    new.id,
    new.raw_user_meta_data->>'ime',
    new.raw_user_meta_data->>'priimek'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
