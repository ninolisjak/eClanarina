-- ================================================================
-- Preverjanje stanja baze — NIČESAR NE SPREMINJA
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
-- ================================================================
-- Izpiše, katere migracije so v tej bazi že opravljene in katere ne.
-- Vrstice z "MANJKA" so na vrhu — dokler je katera od njih tam,
-- bo ustrezna stran v aplikaciji vrnila napako.
--
-- Vrstni red zaganjanja je v supabase/README.md.
-- ================================================================

with pricakovano (migracija, vrsta, objekt) as (
  values
    ('schema.sql',                     'tabela',   'klubi'),
    ('schema.sql',                     'tabela',   'profili'),
    ('schema.sql',                     'tabela',   'selekcije'),
    ('schema.sql',                     'tabela',   'tipi_clanarin'),
    ('schema.sql',                     'tabela',   'clani'),
    ('schema.sql',                     'tabela',   'placila'),
    ('schema.sql',                     'funkcija', 'moj_klub_id'),
    ('registriraj_klub.sql',           'funkcija', 'registriraj_klub'),
    ('migrate_opomniki.sql',           'tabela',   'opomniki_nastavitve'),
    ('migrate_opomniki.sql',           'tabela',   'opomniki_log'),
    ('migrate_portal_clani.sql',       'stolpec',  'clani.user_id'),
    ('migrate_portal_clani.sql',       'funkcija', 'moj_clan_id'),
    ('migrate_vloge.sql',              'stolpec',  'selekcije.trener_id'),
    ('migrate_vloge.sql',              'funkcija', 'lahko_ureja_clane'),
    ('migrate_osebje.sql',             'funkcija', 'povezi_osebje_z_klubom'),
    ('migrate_placila_sklic.sql',      'stolpec',  'placila.stevilka'),
    ('migrate_placila_sklic.sql',      'stolpec',  'placila.upn_poslan_at'),
    ('migrate_ponavljajoca.sql',       'stolpec',  'tipi_clanarin.samodejno'),
    ('migrate_ponavljajoca.sql',       'stolpec',  'placila.tip_clanarine_id'),
    ('migrate_ponavljajoca.sql',       'stolpec',  'placila.obdobje'),
    ('migrate_meseci_in_izpiski.sql',  'stolpec',  'tipi_clanarin.meseci'),
    ('migrate_meseci_in_izpiski.sql',  'stolpec',  'clani.clanarina_pavzirana'),
    ('migrate_meseci_in_izpiski.sql',  'tabela',   'banka_transakcije'),
    ('migrate_leads.sql',              'tabela',   'leads'),
    ('migrate_leads_soglasje.sql',     'stolpec',  'leads.soglasje_sprejeto_at'),
    ('migrate_leads_ip.sql',           'stolpec',  'leads.ip_hash'),
    ('migrate_superadmin_log.sql',     'tabela',   'superadmin_log'),
    ('migrate_onboarding_nudge_log.sql','tabela',  'onboarding_nudge_log'),
    ('migrate_klub_barve.sql',         'stolpec',  'klubi.barva_primary'),
    ('migrate_vodic_viden.sql',        'stolpec',  'profili.vodic_viden'),
    ('migrate_dvomesecno.sql',         'omejitev', 'tipi_clanarin_obdobje_check'),
    ('migrate_sklic_clan_mesec.sql',   'stolpec',  'clani.stevilka'),
    ('migrate_sklic_clan_mesec.sql',   'stolpec',  'klubi.ddv_zavezanec'),
    ('migrate_sklic_clan_mesec.sql',   'funkcija', 'clani_privzeta_stevilka')
),
stanje as (
  select
    p.migracija,
    p.vrsta,
    p.objekt,
    case p.vrsta
      when 'tabela' then to_regclass('public.' || p.objekt) is not null
      when 'stolpec' then exists (
        select 1 from information_schema.columns c
         where c.table_schema = 'public'
           and c.table_name   = split_part(p.objekt, '.', 1)
           and c.column_name  = split_part(p.objekt, '.', 2)
      )
      when 'funkcija' then exists (
        select 1 from pg_proc pr
          join pg_namespace n on n.oid = pr.pronamespace
         where n.nspname = 'public' and pr.proname = p.objekt
      )
      -- Staro omejitev s tem imenom Postgres ustvari že iz schema.sql,
      -- zato preverimo še, ali dovoli 'dvomesecno'.
      when 'omejitev' then exists (
        select 1 from pg_constraint co
         where co.conname = p.objekt
           and pg_get_constraintdef(co.oid) like '%dvomesecno%'
      )
    end as obstaja
  from pricakovano p
)
select
  case when obstaja then 'OK' else 'MANJKA' end as stanje,
  migracija,
  vrsta,
  objekt
from stanje
order by obstaja, migracija, objekt;
