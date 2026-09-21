-- ================================================================
-- Migracija: sistem opomnikov za plačila
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================

-- Nastavitve opomnikov po klubih
create table if not exists opomniki_nastavitve (
  id              uuid primary key default gen_random_uuid(),
  klub_id         uuid not null unique references klubi(id) on delete cascade,
  aktiven         boolean not null default false,
  dni_pred        int  not null default 7,   -- pošlji X dni pred zapadlostjo
  poslji_zapadle  boolean not null default true, -- pošlji tudi že zapadlim
  predmet         text not null default 'Opomnik za plačilo članarine',
  besedilo        text not null default
    'Spoštovani {ime} {priimek},' || chr(10) || chr(10) ||
    'obveščamo vas, da imate odprto plačilo članarine v znesku {znesek} €.' || chr(10) ||
    'Rok za plačilo: {rok}.' || chr(10) || chr(10) ||
    'Hvala za razumevanje.' || chr(10) || chr(10) ||
    'Lep pozdrav,' || chr(10) || '{klub}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Log poslanih opomnikov (idempotenca)
create table if not exists opomniki_log (
  id          uuid primary key default gen_random_uuid(),
  klub_id     uuid not null references klubi(id) on delete cascade,
  placilo_id  uuid not null references placila(id) on delete cascade,
  clan_email  text not null,
  poslan_ob   timestamptz not null default now(),
  poslan_dan  date        not null default current_date,
  unique (placilo_id, clan_email, poslan_dan)
);

-- RLS
alter table opomniki_nastavitve enable row level security;
alter table opomniki_log        enable row level security;

drop policy if exists "opomniki_nastavitve_all" on opomniki_nastavitve;
drop policy if exists "opomniki_nastavitve_all" on opomniki_nastavitve;
create policy "opomniki_nastavitve_all" on opomniki_nastavitve
  for all using (klub_id = moj_klub_id());

drop policy if exists "opomniki_log_select" on opomniki_log;
drop policy if exists "opomniki_log_select" on opomniki_log;
create policy "opomniki_log_select" on opomniki_log
  for select using (klub_id = moj_klub_id());

-- Cron route potrebuje service_role, zato log insert ni vezan na RLS
-- (cron kliče z CRON_SECRET, ne z uporabniškim JWT)
drop policy if exists "opomniki_log_insert_service" on opomniki_log;
drop policy if exists "opomniki_log_insert_service" on opomniki_log;
create policy "opomniki_log_insert_service" on opomniki_log
  for insert with check (true);
