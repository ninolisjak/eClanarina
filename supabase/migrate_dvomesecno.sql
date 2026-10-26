-- ================================================================
-- Migracija: dvomesečna članarina
-- Zaženi v: Supabase Dashboard → SQL Editor → Run
--
-- Kaj naredi:
--  tipi_clanarin.obdobje dovoli tudi 'dvomesecno' (obračun vsaka 2 meseca,
--  od mesec_v_letu naprej). Brez tega shranjevanje takega tipa vrne napako.
--
-- Varno za ponovni zagon: staro omejitev poiščemo po vsebini (v schema.sql
-- je bila zapisana brez imena), jo odstranimo in dodamo novo z imenom.
-- ================================================================

do $$
declare
  r record;
begin
  for r in
    select conname
      from pg_constraint
     where conrelid = 'public.tipi_clanarin'::regclass
       and contype = 'c'
       and pg_get_constraintdef(oid) like '%obdobje%'
  loop
    execute format('alter table tipi_clanarin drop constraint %I', r.conname);
  end loop;
end $$;

alter table tipi_clanarin add constraint tipi_clanarin_obdobje_check
  check (obdobje in ('mesecno', 'dvomesecno', 'letno', 'polletno'));
