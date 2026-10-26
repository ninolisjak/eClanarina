# Baza — vrstni red migracij

Vse datoteke se zaganjajo ročno v **Supabase Dashboard → SQL Editor → Run**.
Poženi jih po vrsti od zgoraj navzdol; vsaka je napisana tako, da jo je varno
pognati **večkrat** (ponovni zagon ne naredi ničesar novega in ne javi napake).

Če ne veš, kje je baza obstala, najprej poženi [`preveri.sql`](preveri.sql) —
izpiše, kateri objekti manjkajo, in ob vsakem tudi datoteko, ki ga doda.
Ničesar ne spreminja.

| # | Datoteka | Kaj doda | Brez tega ne dela |
|---|----------|----------|-------------------|
| 1 | `schema.sql` | Osnovne tabele (klubi, profili, selekcije, tipi_clanarin, clani, placila), RLS, `moj_klub_id()`, trigger za nov profil | vse |
| 2 | `registriraj_klub.sql` | `registriraj_klub()` — atomarno ustvari klub in poveže profil | onboarding |
| 3 | `migrate_sekcije_to_selekcije.sql` | Preimenuje staro tabelo `sekcije` v `selekcije` | samo stare namestitve; na novi bazi ne naredi nič |
| 4 | `migrate_opomniki.sql` | `opomniki_nastavitve`, `opomniki_log` | nastavitve opomnikov, dnevni cron |
| 5 | `migrate_portal_clani.sql` | `clani.user_id`, `moj_clan_id()`, politike za člane | `/portal` |
| 6 | `migrate_vloge.sql` | `selekcije.trener_id`, `moja_vloga()`, `je_admin()`, `lahko_ureja_clane()` in politike po vlogah | vse role razen predsednika |
| 7 | `migrate_osebje.sql` | Pomožne funkcije kot SECURITY DEFINER + `povezi_osebje_z_klubom()` | vabila blagajniku/trenerju |
| 8 | `migrate_placila_sklic.sql` | `placila.stevilka`, `placila.upn_poslan_at`, trigger za sklic `SI00 <stevilka>` | `/dashboard/placila` |
| 9 | `migrate_ponavljajoca.sql` | Nastavitve samodejnega obračunavanja, `placila.tip_clanarine_id`, `placila.obdobje` + enoličnost | `/dashboard/nastavitve`, samodejne članarine |
| 10 | `migrate_meseci_in_izpiski.sql` | `tipi_clanarin.meseci`, pavziranje člana, `banka_transakcije` | `/dashboard/clani`, `/dashboard/nastavitve`, uvoz izpiskov |
| 11 | `migrate_leads.sql` | `leads` (prijave v pilot) | prijavnica in `/superadmin/leadi` |
| 12 | `migrate_leads_soglasje.sql` | `leads.soglasje_sprejeto_at` | zapis soglasja ob prijavi |
| 13 | `migrate_leads_ip.sql` | `leads.ip_hash` | omejevanje števila prijav z istega naslova |
| 14 | `migrate_superadmin_log.sql` | `superadmin_log` | `/superadmin/napake` |
| 15 | `migrate_onboarding_nudge_log.sql` | `onboarding_nudge_log` | onboarding opomniki (cron ob 08:00) |
| 16 | `migrate_klub_barve.sql` | `klubi.barva_primary`, `klubi.barva_secondary` | barve kluba |
| 17 | `migrate_vodic_viden.sql` | `profili.vodic_viden` | vodič po aplikaciji |
| 18 | `migrate_dvomesecno.sql` | `tipi_clanarin.obdobje` dovoli `dvomesecno` | shranjevanje dvomesečne članarine |
| 19 | `migrate_sklic_clan_mesec.sql` | `clani.stevilka`, sklic `SI00 077-02-2026` (član-mesec-leto), `klubi.ddv_zavezanec` | pošiljanje UPN, položnica, samodejne članarine |

## Na kaj paziti

**Vrstni red ni poljuben.** Koraki 5–7 drug drugemu prepisujejo RLS politike in
pomožne funkcije: `migrate_vloge.sql` nadomesti široke politike iz `schema.sql`
z omejitvami po vlogah, `migrate_osebje.sql` pa iste funkcije predela v
SECURITY DEFINER, da ne pride do rekurzije. Obratni vrstni red pusti bazo v
stanju, ki na videz dela, v resnici pa vsak član kluba lahko ureja vse.

**Če kdaj znova poženeš `schema.sql`** (npr. ker dodajaš tabelo), za njim
obvezno poženi še `migrate_portal_clani.sql`, `migrate_vloge.sql` in
`migrate_osebje.sql`. `schema.sql` namreč vrne politike `clani_all`,
`placila_all`, `selekcije_all` in `tipi_all`, ki dovolijo vse vsakomur v klubu,
in te se v Postgresu z omejitvami po vlogah **seštejejo**, ne prepišejo.

**Nova namestitev** = vseh 19 korakov po vrsti. Korak 3 na prazni bazi ne
naredi nič, ker `sekcije` ne obstajajo — pusti ga v seznamu, da je vrstni red
enak za vse baze.

## Po migracijah

V Supabase → Authentication → URL Configuration mora biti med **Redirect URLs**:

```
http://localhost:3000/**
https://<produkcijska-domena>/**
```

Brez tega povezava za ponastavitev gesla in povezava za prvo prijavo pristaneta
na domači strani namesto na `/ponastavi-geslo`.
